import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getPhoneLast4 } from "@/lib/format";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const trackSchema = z.object({
  orderCode: z.string().trim().min(4).max(32),
  phoneLast4: z.string().trim().regex(/^\d{4}$/, "Enter the last 4 digits of your phone number"),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`track:${ip}`, 20, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many lookup attempts. Please wait a few minutes." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = trackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid order tracking lookup." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { orderCode: parsed.data.orderCode.toUpperCase() },
      include: {
        items: {
          select: {
            id: true,
            titleSnapshot: true,
            portionSnapshot: true,
            quantity: true,
            unitPricePKR: true,
            lineTotalPKR: true,
            isSampleSnapshot: true,
          },
        },
        statusHistory: {
          select: {
            id: true,
            toStatus: true,
            note: true,
            createdAt: true,
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!order || getPhoneLast4(order.customerPhone) !== parsed.data.phoneLast4) {
      return NextResponse.json(
        { error: "No matching order found for that reference and phone suffix." },
        { status: 404 }
      );
    }

    // Return privacy-safe order status without exposing full PII
    return NextResponse.json({
      order: {
        orderCode: order.orderCode,
        status: order.status,
        orderMode: order.orderMode,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        pickupTime: order.pickupTime,
        subtotalPKR: order.subtotalPKR,
        deliveryFeePKR: order.deliveryFeePKR,
        taxPKR: order.taxPKR,
        discountPKR: order.discountPKR,
        totalPKR: order.totalPKR,
        isDemo: order.isDemo,
        createdAt: order.createdAt,
        items: order.items,
        statusHistory: order.statusHistory,
      },
    });
  } catch {
    return NextResponse.json({ error: "Unable to track order." }, { status: 500 });
  }
}
