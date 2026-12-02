import { NextResponse } from "next/server";
import { Prisma, PaymentMethod, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import { getRestaurantSettings } from "@/lib/settings";
import { generateReferenceCode, normalizePakistanPhone } from "@/lib/format";
import {
  calculateOrderTotals,
  ModifierGroup,
  OrderCalculationLine,
  resolveModifiersForItem,
} from "@/lib/order-pricing";
import { signOrderAccessToken } from "@/lib/order-access";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";
import { createOrderSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status");
  const demoParam = searchParams.get("demo");

  const where: Prisma.OrderWhereInput = {};
  if (isStaffRole(session.role)) {
    if (statusParam && statusParam !== "ALL") {
      where.status = statusParam as Prisma.EnumOrderStatusFilter["equals"];
    }
    if (demoParam === "false") {
      where.isDemo = false;
    } else if (demoParam === "true") {
      where.isDemo = true;
    }
  } else {
    where.userId = session.sub;
  }

  const orders = await prisma.order.findMany({
    where,
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`order:${ip}`, 20, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many order requests. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid order details." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const existingByIdempotency = await prisma.order.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
      include: { items: true, statusHistory: true },
    });
    if (existingByIdempotency) {
      return NextResponse.json({
        order: existingByIdempotency,
        accessToken: signOrderAccessToken(existingByIdempotency.orderCode),
        deduplicated: true,
      });
    }

    const settings = await getRestaurantSettings();
    if (input.orderMode === "DELIVERY" && !settings.deliveryEnabled) {
      return NextResponse.json(
        { error: "Delivery is currently disabled. Please choose Pickup or Order Enquiry." },
        { status: 400 }
      );
    }
    if (input.orderMode === "PICKUP" && !settings.pickupEnabled) {
      return NextResponse.json(
        { error: "Counter pickup is currently disabled. Please use Order Enquiry." },
        { status: 400 }
      );
    }
    if (
      input.orderMode === "DELIVERY" &&
      (!input.deliveryAddress || input.deliveryAddress.trim().length < 8)
    ) {
      return NextResponse.json(
        { error: "Please provide a complete delivery address." },
        { status: 400 }
      );
    }

    const session = await getSessionUser();

    const createdOrder = await prisma.$transaction(async (tx) => {
      const uniqueIds = [...new Set(input.items.map((i) => i.menuItemId))];
      const dbItems = await tx.menuItem.findMany({
        where: { id: { in: uniqueIds }, published: true },
      });
      const itemById = new Map(dbItems.map((d) => [d.id, d]));

      const calcLines: OrderCalculationLine[] = [];
      for (const reqItem of input.items) {
        const dbItem = itemById.get(reqItem.menuItemId);
        if (!dbItem || !dbItem.isAvailable) {
          throw new Error(`Item is unavailable or not found.`);
        }
        if (dbItem.pricePKR === null) {
          throw new Error(`"${dbItem.title}" does not have a confirmed price yet.`);
        }
        if (dbItem.stockCount !== null && dbItem.stockCount < reqItem.quantity) {
          throw new Error(`Insufficient stock remaining for "${dbItem.title}".`);
        }

        if (dbItem.stockCount !== null) {
          await tx.menuItem.update({
            where: { id: dbItem.id },
            data: { stockCount: { decrement: reqItem.quantity } },
          });
        }

        const modGroups = Array.isArray(dbItem.modifiers)
          ? (dbItem.modifiers as unknown as ModifierGroup[])
          : [];
        const resolvedMods = resolveModifiersForItem(modGroups, reqItem.selectedModifiers);
        const modDelta = resolvedMods.reduce((sum, m) => sum + m.priceDeltaPKR, 0);
        const unitPricePKR = dbItem.pricePKR + modDelta;
        const lineTotalPKR = unitPricePKR * reqItem.quantity;

        calcLines.push({
          menuItemId: dbItem.id,
          title: dbItem.title,
          portion: dbItem.portion,
          basePricePKR: dbItem.pricePKR,
          quantity: reqItem.quantity,
          resolvedModifiers: resolvedMods,
          unitPricePKR,
          lineTotalPKR,
          taxPercent: dbItem.taxPercent,
          isSample: dbItem.isSample,
        });
      }

      const rawSubtotal = calcLines.reduce((acc, l) => acc + l.lineTotalPKR, 0);
      if (settings.minOrderPKR > 0 && rawSubtotal < settings.minOrderPKR) {
        throw new Error(
          `Minimum order subtotal is Rs. ${settings.minOrderPKR.toLocaleString("en-PK")}.`
        );
      }

      let discountPKR = 0;
      let appliedCoupon: string | null = null;
      if (input.couponCode && settings.promotionsEnabled) {
        const coupon = await tx.coupon.findUnique({
          where: { code: input.couponCode.trim().toUpperCase() },
        });
        if (!coupon || !coupon.isActive) {
          throw new Error("Coupon code is invalid or inactive.");
        }
        if (coupon.expiresAt && coupon.expiresAt < new Date()) {
          throw new Error("This coupon code has expired.");
        }
        if (rawSubtotal < coupon.minOrderPKR) {
          throw new Error(
            `Coupon requires a minimum order of Rs. ${coupon.minOrderPKR}.`
          );
        }
        discountPKR =
          coupon.discountType === "PERCENT"
            ? Math.round((rawSubtotal * coupon.discountValue) / 100)
            : coupon.discountValue;
        appliedCoupon = coupon.code;
      }

      const totals = calculateOrderTotals({
        lines: calcLines,
        orderMode: input.orderMode,
        deliveryFeePKR: settings.deliveryFeePKR,
        defaultTaxPercent: settings.taxPercent,
        discountPKR,
      });

      const paymentMethod: PaymentMethod =
        input.orderMode === "PICKUP"
          ? "CASH_ON_PICKUP"
          : input.orderMode === "DELIVERY"
          ? "CASH_ON_DELIVERY"
          : "ORDER_ENQUIRY_ONLY";

      const paymentStatus: PaymentStatus =
        input.orderMode === "ENQUIRY" ? "NOT_APPLICABLE" : "UNPAID";

      const orderCode = generateReferenceCode("AZP");

      return tx.order.create({
        data: {
          orderCode,
          idempotencyKey: input.idempotencyKey,
          userId: session?.sub ?? null,
          customerName: input.customerName,
          customerPhone: normalizePakistanPhone(input.customerPhone),
          customerEmail: input.customerEmail || null,
          orderMode: input.orderMode,
          deliveryAddress: input.deliveryAddress?.trim() || null,
          pickupTime: input.pickupTime?.trim() || "ASAP (Confirm with kitchen)",
          notes: input.notes?.trim() || null,
          status: "PENDING",
          paymentMethod,
          paymentStatus,
          subtotalPKR: totals.subtotalPKR,
          deliveryFeePKR: totals.deliveryFeePKR,
          taxPKR: totals.taxPKR,
          discountPKR: totals.discountPKR,
          totalPKR: totals.totalPKR,
          couponCode: appliedCoupon,
          isDemo: false,
          items: {
            create: calcLines.map((l) => ({
              menuItemId: l.menuItemId,
              titleSnapshot: l.title,
              portionSnapshot: l.portion,
              unitPricePKR: l.unitPricePKR,
              quantity: l.quantity,
              modifiersSnapshot: l.resolvedModifiers as unknown as Prisma.InputJsonValue,
              lineTotalPKR: l.lineTotalPKR,
              isSampleSnapshot: l.isSample,
            })),
          },
          statusHistory: {
            create: [
              {
                toStatus: "PENDING",
                note: `Order submitted via ${input.orderMode.toLowerCase()} flow`,
                actorId: session?.sub ?? null,
                actorRole: session?.role ?? null,
              },
            ],
          },
        },
        include: { items: true, statusHistory: true },
      });
    });

    await recordAuditLog({
      actorId: session?.sub ?? null,
      actorEmail: session?.email ?? input.customerEmail ?? null,
      actorRole: session?.role ?? null,
      action: "ORDER_CREATED",
      entityType: "Order",
      entityId: createdOrder.id,
      details: {
        orderCode: createdOrder.orderCode,
        totalPKR: createdOrder.totalPKR,
        orderMode: createdOrder.orderMode,
      },
    });

    return NextResponse.json(
      {
        order: createdOrder,
        accessToken: signOrderAccessToken(createdOrder.orderCode),
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to submit order.";
    const status = message.includes("Insufficient") || message.includes("Invalid") || message.includes("Minimum") || message.includes("Coupon") || message.includes("unavailable") ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
