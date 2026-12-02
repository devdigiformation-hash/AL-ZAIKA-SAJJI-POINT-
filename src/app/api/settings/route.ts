import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { canManageCatalogOrSettings, getSessionUser } from "@/lib/auth";
import { getRestaurantSettings } from "@/lib/settings";
import { recordAuditLog } from "@/lib/audit";

const settingsUpdateSchema = z.object({
  restaurantName: z.string().trim().min(2).max(80).optional(),
  tagline: z.string().trim().min(2).max(120).optional(),
  routingProviderLabel: z.string().trim().min(2).max(120).optional(),
  whatsappNumber: z.string().trim().min(7).max(20).optional(),
  whatsappDisplay: z.string().trim().min(7).max(24).optional(),
  isContactVerified: z.boolean().optional(),
  verifiedPhone: z.string().trim().max(30).nullable().optional(),
  verifiedEmail: z.string().trim().email().nullable().optional().or(z.literal("")),
  verifiedAddress: z.string().trim().max(260).nullable().optional(),
  city: z.string().trim().max(60).nullable().optional(),
  mapLatitude: z.number().min(-90).max(90).nullable().optional(),
  mapLongitude: z.number().min(-180).max(180).nullable().optional(),
  mapVerified: z.boolean().optional(),
  hoursVerified: z.boolean().optional(),
  openingHours: z.unknown().optional(),
  tableCapacityTotal: z.number().int().min(1).max(500).nullable().optional(),
  maxPartySize: z.number().int().min(1).max(60).optional(),
  pickupEnabled: z.boolean().optional(),
  deliveryEnabled: z.boolean().optional(),
  deliveryRadiusKm: z.number().min(0).max(100).nullable().optional(),
  deliveryFeePKR: z.number().int().min(0).max(10000).optional(),
  minOrderPKR: z.number().int().min(0).max(50000).optional(),
  taxPercent: z.number().int().min(0).max(30).optional(),
  promotionsEnabled: z.boolean().optional(),
  menuSampleMode: z.boolean().optional(),
});

export async function GET() {
  const settings = await getRestaurantSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  const session = await getSessionUser();
  if (!session || !canManageCatalogOrSettings(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = settingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid settings payload." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.restaurantSettings.update({
      where: { id: "default" },
      data: {
        ...(d.restaurantName !== undefined ? { restaurantName: d.restaurantName } : {}),
        ...(d.tagline !== undefined ? { tagline: d.tagline } : {}),
        ...(d.routingProviderLabel !== undefined ? { routingProviderLabel: d.routingProviderLabel } : {}),
        ...(d.whatsappNumber !== undefined ? { whatsappNumber: d.whatsappNumber.replace(/\D/g, "") } : {}),
        ...(d.whatsappDisplay !== undefined ? { whatsappDisplay: d.whatsappDisplay } : {}),
        ...(d.isContactVerified !== undefined ? { isContactVerified: d.isContactVerified } : {}),
        ...(d.verifiedPhone !== undefined ? { verifiedPhone: d.verifiedPhone || null } : {}),
        ...(d.verifiedEmail !== undefined ? { verifiedEmail: d.verifiedEmail || null } : {}),
        ...(d.verifiedAddress !== undefined ? { verifiedAddress: d.verifiedAddress || null } : {}),
        ...(d.city !== undefined ? { city: d.city || null } : {}),
        ...(d.mapLatitude !== undefined ? { mapLatitude: d.mapLatitude } : {}),
        ...(d.mapLongitude !== undefined ? { mapLongitude: d.mapLongitude } : {}),
        ...(d.mapVerified !== undefined ? { mapVerified: d.mapVerified } : {}),
        ...(d.hoursVerified !== undefined ? { hoursVerified: d.hoursVerified } : {}),
        ...(d.openingHours !== undefined ? { openingHours: d.openingHours as Prisma.InputJsonValue } : {}),
        ...(d.tableCapacityTotal !== undefined ? { tableCapacityTotal: d.tableCapacityTotal } : {}),
        ...(d.maxPartySize !== undefined ? { maxPartySize: d.maxPartySize } : {}),
        ...(d.pickupEnabled !== undefined ? { pickupEnabled: d.pickupEnabled } : {}),
        ...(d.deliveryEnabled !== undefined ? { deliveryEnabled: d.deliveryEnabled } : {}),
        ...(d.deliveryRadiusKm !== undefined ? { deliveryRadiusKm: d.deliveryRadiusKm } : {}),
        ...(d.deliveryFeePKR !== undefined ? { deliveryFeePKR: d.deliveryFeePKR } : {}),
        ...(d.minOrderPKR !== undefined ? { minOrderPKR: d.minOrderPKR } : {}),
        ...(d.taxPercent !== undefined ? { taxPercent: d.taxPercent } : {}),
        ...(d.promotionsEnabled !== undefined ? { promotionsEnabled: d.promotionsEnabled } : {}),
        ...(d.menuSampleMode !== undefined ? { menuSampleMode: d.menuSampleMode } : {}),
      },
    });

    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      actorRole: session.role,
      action: "SETTINGS_UPDATED",
      entityType: "RestaurantSettings",
      entityId: "default",
      details: { changedKeys: Object.keys(d) },
    });

    return NextResponse.json({ settings: updated });
  } catch (err) {
    console.error("Update settings error:", err);
    return NextResponse.json({ error: "Failed to save settings." }, { status: 500 });
  }
}
