import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { canManageCatalogOrSettings, getSessionUser } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { menuItemUpsertSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const categorySlug = searchParams.get("category");
  const search = searchParams.get("q")?.trim();
  const includeUnpublished = searchParams.get("all") === "1";

  let showAll = false;
  if (includeUnpublished) {
    const session = await getSessionUser();
    if (session && ["OWNER", "MANAGER", "STAFF"].includes(session.role)) {
      showAll = true;
    }
  }

  const where: Prisma.MenuItemWhereInput = showAll ? {} : { published: true };
  if (categorySlug && categorySlug !== "all") {
    where.category = { slug: categorySlug };
  }
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ];
  }

  const [categories, items] = await Promise.all([
    prisma.category.findMany({
      where: showAll ? undefined : { isPublished: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.menuItem.findMany({
      where,
      include: { category: { select: { id: true, slug: true, name: true, nameUrdu: true } } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  return NextResponse.json({ categories, items });
}

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session || !canManageCatalogOrSettings(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = menuItemUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid menu item payload." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const item = await prisma.menuItem.create({
      data: {
        title: data.title,
        titleUrdu: data.titleUrdu ?? null,
        slug: data.slug,
        categoryId: data.categoryId,
        description: data.description,
        portion: data.portion,
        pricePKR: data.pricePKR,
        taxPercent: data.taxPercent,
        isAvailable: data.isAvailable,
        stockCount: data.stockCount ?? null,
        prepMinutes: data.prepMinutes,
        imageUrl: data.imageUrl ?? null,
        galleryImages: data.imageUrl ? [data.imageUrl] : [],
        modifiers: data.modifiers as unknown as Prisma.InputJsonValue,
        allergens: data.allergens,
        allergensVerified: data.allergensVerified,
        published: data.published,
        isSample: data.isSample,
        featured: data.featured,
        sortOrder: data.sortOrder,
      },
    });

    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      actorRole: session.role,
      action: "MENU_ITEM_CREATED",
      entityType: "MenuItem",
      entityId: item.id,
      details: { title: item.title, slug: item.slug, isSample: item.isSample },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    console.error("Create menu item error:", err);
    return NextResponse.json({ error: "Failed to create menu item." }, { status: 500 });
  }
}
