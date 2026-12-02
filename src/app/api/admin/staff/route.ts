import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { canManageStaff, getSessionUser, hashPassword } from "@/lib/auth";
import { normalizePakistanPhone } from "@/lib/format";
import { recordAuditLog } from "@/lib/audit";
import { pakistanPhoneSchema } from "@/lib/validation";

const createStaffSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().toLowerCase(),
  phone: pakistanPhoneSchema,
  password: z.string().min(8).max(120),
  role: z.enum(["STAFF", "MANAGER", "OWNER"]),
});

export async function GET() {
  const session = await getSessionUser();
  if (!session || !canManageStaff(session.role)) {
    return NextResponse.json({ error: "Owner access required." }, { status: 403 });
  }

  const staff = await prisma.user.findMany({
    where: { role: { in: ["OWNER", "MANAGER", "STAFF"] } },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ staff });
}

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session || !canManageStaff(session.role)) {
    return NextResponse.json({ error: "Owner access required." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = createStaffSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid staff account payload." },
        { status: 400 }
      );
    }

    const exists = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (exists) {
      return NextResponse.json({ error: "Email is already registered." }, { status: 409 });
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const created = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        phone: normalizePakistanPhone(parsed.data.phone),
        passwordHash,
        role: parsed.data.role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      actorRole: session.role,
      action: "STAFF_CREATED",
      entityType: "User",
      entityId: created.id,
      details: { email: created.email, role: created.role },
    });

    return NextResponse.json({ staff: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create staff member." }, { status: 500 });
  }
}

const patchStaffSchema = z.object({
  id: z.string().uuid(),
  role: z.enum(["STAFF", "MANAGER", "OWNER"]).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(request: Request) {
  const session = await getSessionUser();
  if (!session || !canManageStaff(session.role)) {
    return NextResponse.json({ error: "Owner access required." }, { status: 403 });
  }

  const body = await request.json();
  const parsed = patchStaffSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  if (parsed.data.id === session.sub && parsed.data.isActive === false) {
    return NextResponse.json({ error: "Cannot deactivate your own owner session." }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id: parsed.data.id },
    data: {
      ...(parsed.data.role ? { role: parsed.data.role } : {}),
      ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  await recordAuditLog({
    actorId: session.sub,
    actorEmail: session.email,
    actorRole: session.role,
    action: "STAFF_UPDATED",
    entityType: "User",
    entityId: updated.id,
    details: { role: updated.role, isActive: updated.isActive },
  });

  return NextResponse.json({ staff: updated });
}
