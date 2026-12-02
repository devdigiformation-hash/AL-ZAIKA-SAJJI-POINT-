import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { canManageCatalogOrSettings, getSessionUser, isStaffRole } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const couponSchema = z.object({
  code: z.string().trim().min(3).max(24).transform((s) => s.toUpperCase()),
  description: z.string().trim().min(3).max(140),
  discountType: z.enum(["PERCENT", "FIXED_PKR"]),
  discountValue: z.number().int().min(1).max(100000),
  minOrderPKR: z.number().int().min(0).max(500000).default(0),
  isActive: z.boolean().default(true),
});

export async function GET() {
  const session = await getSessionUser();
  if (!session || !isStaffRole(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ coupons });
}

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session || !canManageCatalogOrSettings(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const body = await request.json();
    const parsed = couponSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid coupon." },
        { status: 400 }
      );
    }
    const coupon = await prisma.coupon.create({ data: parsed.data });
    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      actorRole: session.role,
      action: "COUPON_CREATED",
      entityType: "Coupon",
      entityId: coupon.id,
      details: { code: coupon.code },
    });
    return NextResponse.json({ coupon }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Coupon code already exists or failed." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const session = await getSessionUser();
  if (!session || !canManageCatalogOrSettings(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  const id = typeof body?.id === "string" ? body.id : "";
  const isActive = typeof body?.isActive === "boolean" ? body.isActive : undefined;
  if (!id || isActive === undefined) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const coupon = await prisma.coupon.update({ where: { id }, data: { isActive } });
  return NextResponse.json({ coupon });
}
