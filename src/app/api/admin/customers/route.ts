import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canManageCatalogOrSettings, getSessionUser, isStaffRole } from "@/lib/auth";

function maskPhone(phone: string | null): string | null {
  if (!phone) return null;
  if (phone.length <= 6) return "****";
  return `${phone.slice(0, 4)}****${phone.slice(-3)}`;
}

export async function GET() {
  const session = await getSessionUser();
  if (!session || !isStaffRole(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const fullPiiAccess = canManageCatalogOrSettings(session.role);

  const customers = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      isActive: true,
      createdAt: true,
      _count: { select: { orders: true, reservations: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const masked = customers.map((c) => ({
    ...c,
    phone: fullPiiAccess ? c.phone : maskPhone(c.phone),
    email: fullPiiAccess ? c.email : c.email.replace(/^(.{2}).+(@.+)$/, "$1***$2"),
  }));

  return NextResponse.json({ customers: masked, piiMasked: !fullPiiAccess });
}
