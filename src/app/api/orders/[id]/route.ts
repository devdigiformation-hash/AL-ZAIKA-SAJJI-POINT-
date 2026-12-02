import { NextResponse } from "next/server";
import { OrderStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import { canTransitionOrderStatus } from "@/lib/order-pricing";
import { verifyOrderAccessToken } from "@/lib/order-access";
import { recordAuditLog } from "@/lib/audit";

const patchOrderSchema = z.object({
  status: z.enum(["PENDING", "ACCEPTED", "PREPARING", "READY", "COMPLETED", "CANCELLED"]),
  note: z.string().trim().max(300).optional(),
  paymentStatus: z.enum(["UNPAID", "NOT_APPLICABLE", "PAID_AT_COUNTER"]).optional(),
});

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const accessToken = searchParams.get("token") ?? "";
  const session = await getSessionUser();

  const order = await prisma.order.findFirst({
    where: { OR: [{ id }, { orderCode: id.toUpperCase() }] },
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const isStaff = session && isStaffRole(session.role);
  const isOwnerCustomer = session && order.userId === session.sub;
  const hasValidToken = verifyOrderAccessToken(order.orderCode, accessToken);

  if (!isStaff && !isOwnerCustomer && !hasValidToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  return NextResponse.json({ order });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser();
  if (!session || !isStaffRole(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = patchOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid order update." },
        { status: 400 }
      );
    }

    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const nextStatus = parsed.data.status as OrderStatus;
    const statusChanging = nextStatus !== existing.status;

    if (statusChanging && !canTransitionOrderStatus(existing.status, nextStatus)) {
      return NextResponse.json(
        {
          error: `Cannot transition order from ${existing.status} to ${nextStatus}.`,
        },
        { status: 400 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const order = await tx.order.update({
        where: { id },
        data: {
          status: nextStatus,
          ...(parsed.data.paymentStatus ? { paymentStatus: parsed.data.paymentStatus } : {}),
        },
        include: { items: true, statusHistory: { orderBy: { createdAt: "asc" } } },
      });

      if (statusChanging) {
        await tx.orderStatusHistory.create({
          data: {
            orderId: id,
            fromStatus: existing.status,
            toStatus: nextStatus,
            note: parsed.data.note ?? `Updated by ${session.name}`,
            actorId: session.sub,
            actorRole: session.role,
          },
        });
      }
      return order;
    });

    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      actorRole: session.role,
      action: "ORDER_STATUS_UPDATED",
      entityType: "Order",
      entityId: updated.id,
      details: {
        orderCode: updated.orderCode,
        fromStatus: existing.status,
        toStatus: nextStatus,
        note: parsed.data.note ?? null,
      },
    });

    return NextResponse.json({ order: updated });
  } catch (err) {
    console.error("Update order error:", err);
    return NextResponse.json({ error: "Failed to update order." }, { status: 500 });
  }
}
