import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const patchReservationSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"]).optional(),
  tableLabel: z.string().trim().max(40).optional().nullable(),
  adminNote: z.string().trim().max(400).optional().nullable(),
});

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
    const parsed = patchReservationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid reservation update." },
        { status: 400 }
      );
    }

    const existing = await prisma.reservation.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Reservation not found." }, { status: 404 });
    }

    const updated = await prisma.reservation.update({
      where: { id },
      data: {
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        ...(parsed.data.tableLabel !== undefined ? { tableLabel: parsed.data.tableLabel } : {}),
        ...(parsed.data.adminNote !== undefined ? { adminNote: parsed.data.adminNote } : {}),
      },
    });

    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      actorRole: session.role,
      action: "RESERVATION_UPDATED",
      entityType: "Reservation",
      entityId: updated.id,
      details: {
        reservationCode: updated.reservationCode,
        fromStatus: existing.status,
        toStatus: updated.status,
        tableLabel: updated.tableLabel,
        adminNote: updated.adminNote,
      },
    });

    return NextResponse.json({ reservation: updated });
  } catch (err) {
    console.error("Update reservation error:", err);
    return NextResponse.json({ error: "Failed to update reservation." }, { status: 500 });
  }
}
