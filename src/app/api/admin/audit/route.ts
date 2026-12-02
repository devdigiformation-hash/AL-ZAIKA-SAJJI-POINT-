import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canManageCatalogOrSettings, getSessionUser } from "@/lib/auth";

export async function GET() {
  const session = await getSessionUser();
  if (!session || !canManageCatalogOrSettings(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 120,
  });

  return NextResponse.json({ logs });
}
