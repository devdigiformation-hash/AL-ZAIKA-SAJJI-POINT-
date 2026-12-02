import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getRestaurantSettings } from "@/lib/settings";
import { MenuBrowser } from "@/components/MenuBrowser";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Menu",
  description:
    "Explore charcoal-roasted Whole Chicken Sajji, BBQ, Sajji Rice, Tandoori Naan, Chutney, Raita, and Beverages at ALZAIKA SAJJI POINT.",
};

export default async function MenuPage() {
  const [settings, categories, items] = await Promise.all([
    getRestaurantSettings(),
    prisma.category.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.menuItem.findMany({
      where: { published: true },
      include: { category: { select: { name: true, slug: true } } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#E7AD4E] uppercase">
          ALZAIKA SAJJI POINT
        </p>
        <h1 className="font-display mt-2 text-4xl font-bold text-[#FFF7EC] sm:text-5xl">
          Our Charcoal &amp; Sajji Menu
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#FFF7EC]/75 sm:text-base">
          Select a dish to customize spice profile, rice pairings, or portions and add directly to
          your pickup order.
        </p>
      </div>

      <MenuBrowser
        categories={categories}
        items={items}
        menuSampleMode={settings.menuSampleMode}
      />
    </div>
  );
}
