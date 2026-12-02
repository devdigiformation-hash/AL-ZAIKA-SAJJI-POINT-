import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { canManageCatalogOrSettings, getSessionUser } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { menuItemUpsertSchema } from "@/lib/validation";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = await getSessionUser();
  const isStaff = session && ["OWNER", "MANAGER", "STAFF"].includes(session.role);

  const item = await prisma.menuItem.findFirst({
    where: {
      OR: [{ id }, { slug: id }],
      ...(isStaff ? {} : { published: true }),
    },
    include: { category: true },
  });

  if (!item) {
    return NextResponse.json({ error: "Menu item not found." }, { status: 404 });
  }
  return NextResponse.json({ item });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser();
  if (!session || !canManageCatalogOrSettings(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = menuItemUpsertSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid update payload." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const updated = await prisma.menuItem.update({
      where: { id },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.titleUrdu !== undefined ? { titleUrdu: data.titleUrdu } : {}),
        ...(data.slug !== undefined ? { slug: data.slug } : {}),
        ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.portion !== undefined ? { portion: data.portion } : {}),
        ...(data.pricePKR !== undefined ? { pricePKR: data.pricePKR } : {}),
        ...(data.taxPercent !== undefined ? { taxPercent: data.taxPercent } : {}),
        ...(data.isAvailable !== undefined ? { isAvailable: data.isAvailable } : {}),
        ...(data.stockCount !== undefined ? { stockCount: data.stockCount } : {}),
        ...(data.prepMinutes !== undefined ? { prepMinutes: data.prepMinutes } : {}),
        ...(data.imageUrl !== undefined
          ? {
              imageUrl: data.imageUrl,
              galleryImages: data.imageUrl ? [data.imageUrl] : [],
            }
          : {}),
        ...(data.modifiers !== undefined
          ? { modifiers: data.modifiers as unknown as Prisma.InputJsonValue }
          : {}),
        ...(data.allergens !== undefined ? { allergens: data.allergens } : {}),
        ...(data.allergensVerified !== undefined
          ? { allergensVerified: data.allergensVerified }
          : {}),
        ...(data.published !== undefined ? { published: data.published } : {}),
        ...(data.isSample !== undefined ? { isSample: data.isSample } : {}),
        ...(data.featured !== undefined ? { featured: data.featured } : {}),
        ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
      },
    });

    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      actorRole: session.role,
      action: "MENU_ITEM_UPDATED",
      entityType: "MenuItem",
      entityId: updated.id,
      details: { title: updated.title, pricePKR: updated.pricePKR, isSample: updated.isSample },
    });

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("Update menu item error:", err);
    return NextResponse.json({ error: "Failed to update menu item." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser();
  if (!session || !canManageCatalogOrSettings(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  try {
    await prisma.menuItem.delete({ where: { id } });
    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      actorRole: session.role,
      action: "MENU_ITEM_DELETED",
      entityType: "MenuItem",
      entityId: id,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Cannot delete item (it may be referenced by existing orders; unpublish it instead)." },
      { status: 409 }
    );
  }
}
