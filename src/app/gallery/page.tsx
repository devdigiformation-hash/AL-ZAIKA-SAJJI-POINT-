import type { Metadata } from "next";
import { getContentBlock } from "@/lib/settings";
import { GalleryLightbox, GalleryItem } from "@/components/GalleryLightbox";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Explore authentic exterior, charcoal Sajji kitchen, and dining imagery of ALZAIKA SAJJI POINT.",
};

export default async function GalleryPage() {
  const block = await getContentBlock("gallery_items");
  const items =
    block &&
    typeof block.metadata === "object" &&
    block.metadata !== null &&
    Array.isArray((block.metadata as { items?: unknown }).items)
      ? ((block.metadata as unknown as { items: GalleryItem[] }).items)
      : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#E7AD4E] uppercase">
          Visual Archive
        </p>
        <h1 className="font-display mt-2 text-4xl font-bold text-[#FFF7EC] sm:text-5xl">
          {block?.title ?? "Restaurant & Culinary Gallery"}
        </h1>
        <p className="mt-3 text-sm text-[#FFF7EC]/75 sm:text-base">
          Authentic stills from our evening exterior, live charcoal Sajji rack, and family
          dining hall. Click any photo for full lightbox inspection.
        </p>
      </div>

      <GalleryLightbox items={items} />
    </div>
  );
}
