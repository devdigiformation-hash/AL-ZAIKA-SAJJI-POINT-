import { NextResponse } from "next/server";
import { ReservationMode, ReservationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import { getRestaurantSettings } from "@/lib/settings";
import { generateReferenceCode, normalizePakistanPhone } from "@/lib/format";
import { computeRemainingCapacity, isWithinOpeningHours } from "@/lib/reservation-rules";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";
import { createReservationSchema } from "@/lib/validation";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const reservations = await prisma.reservation.findMany({
    where: isStaffRole(session.role) ? undefined : { userId: session.sub },
    orderBy: [{ requestedDate: "desc" }, { requestedTime: "asc" }],
    take: 100,
  });

  return NextResponse.json({ reservations });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`reservation:${ip}`, 15, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many reservation requests. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = createReservationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid reservation request." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const settings = await getRestaurantSettings();
    const session = await getSessionUser();

    if (input.partySize > settings.maxPartySize) {
      return NextResponse.json(
        {
          error: `Online reservation requests support up to ${settings.maxPartySize} guests. For larger gatherings, please message us via WhatsApp.`,
        },
        { status: 400 }
      );
    }

    const supportsLiveSlots =
      settings.hoursVerified &&
      settings.tableCapacityTotal !== null &&
      settings.tableCapacityTotal > 0;

    let mode: ReservationMode = "ENQUIRY_REQUEST";
    let status: ReservationStatus = "PENDING";

    if (supportsLiveSlots) {
      if (!isWithinOpeningHours(input.requestedDate, input.requestedTime, settings.openingHours)) {
        return NextResponse.json(
          { error: "Selected date/time is outside verified restaurant dining hours." },
          { status: 400 }
        );
      }

      const sameDay = await prisma.reservation.findMany({
        where: {
          requestedDate: input.requestedDate,
          status: { in: ["PENDING", "CONFIRMED"] },
          isDemo: false,
        },
        select: {
          requestedTime: true,
          durationMinutes: true,
          partySize: true,
          status: true,
        },
      });

      const remaining = computeRemainingCapacity({
        totalCapacity: settings.tableCapacityTotal!,
        requestedTime: input.requestedTime,
        durationMinutes: 90,
        existingReservations: sameDay,
      });

      if (remaining < input.partySize) {
        return NextResponse.json(
          {
            error: `Insufficient seating capacity remaining at ${input.requestedTime} (${remaining} seats left). Please choose another time.`,
          },
          { status: 409 }
        );
      }

      mode = "CONFIRMED_SLOT";
      status = "CONFIRMED";
    }

    const reservation = await prisma.reservation.create({
      data: {
        reservationCode: generateReferenceCode("RES"),
        userId: session?.sub ?? null,
        customerName: input.customerName,
        customerPhone: normalizePakistanPhone(input.customerPhone),
        customerEmail: input.customerEmail || null,
        partySize: input.partySize,
        requestedDate: input.requestedDate,
        requestedTime: input.requestedTime,
        seatingPreference: input.seatingPreference || "No Preference",
        notes: input.notes?.trim() || null,
        mode,
        status,
        isDemo: false,
      },
    });

    await recordAuditLog({
      actorId: session?.sub ?? null,
      actorEmail: session?.email ?? input.customerEmail ?? null,
      actorRole: session?.role ?? null,
      action: "RESERVATION_CREATED",
      entityType: "Reservation",
      entityId: reservation.id,
      details: {
        reservationCode: reservation.reservationCode,
        mode: reservation.mode,
        status: reservation.status,
        partySize: reservation.partySize,
      },
    });

    return NextResponse.json({ reservation }, { status: 201 });
  } catch (err) {
    console.error("Create reservation error:", err);
    return NextResponse.json(
      { error: "Unable to process reservation request." },
      { status: 500 }
    );
  }
}
