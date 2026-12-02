import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://alzaika-sajji-point.vercel.app";

  const staticRoutes = [
    "",
    "/menu",
    "/our-sajji",
    "/about",
    "/reservations",
    "/gallery",
    "/contact",
    "/faq",
    "/order",
    "/track-order",
    "/privacy",
    "/terms",
    "/refund-policy",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" || route === "/menu" ? 1 : 0.7,
  }));

  try {
    const items = await prisma.menuItem.findMany({
      where: { published: true },
      select: { slug: true, updatedAt: true },
    });
    const itemRoutes = items.map((item) => ({
      url: `${baseUrl}/menu/${item.slug}`,
      lastModified: item.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
    return [...staticRoutes, ...itemRoutes];
  } catch {
    return staticRoutes;
  }
}
