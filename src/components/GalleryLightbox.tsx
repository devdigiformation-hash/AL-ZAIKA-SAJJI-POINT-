"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  src: string;
  alt: string;
  provenance: string;
}

export function GalleryLightbox({ items }: { items: GalleryItem[] }) {
  const [filter, setFilter] = useState("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categories = ["All", ...Array.from(new Set(items.map((i) => i.category)))];
  const visible = filter === "All" ? items : items.filter((i) => i.category === filter);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight")
        setLightboxIndex((i) => (i === null ? null : (i + 1) % visible.length));
      if (e.key === "ArrowLeft")
        setLightboxIndex((i) =>
          i === null ? null : (i - 1 + visible.length) % visible.length
        );
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, visible.length]);

  const activeItem = lightboxIndex !== null ? visible[lightboxIndex] : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setFilter(cat);
              setLightboxIndex(null);
            }}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              filter === cat
                ? "bg-[#C72026] text-[#FFF7EC]"
                : "border border-white/15 bg-[#181615] text-[#FFF7EC]/80 hover:border-[#E7AD4E]/50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightboxIndex(idx)}
            className="group overflow-hidden rounded-2xl border border-white/10 bg-[#181615] text-left transition hover:border-[#E7AD4E]/50"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              <Image
                src={item.src}
                alt={item.alt}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-4">
              <span className="text-[11px] font-semibold tracking-wider text-[#E7AD4E] uppercase">
                {item.category}
              </span>
              <h2 className="font-display mt-1 text-xl font-bold text-[#FFF7EC]">
                {item.title}
              </h2>
              <p className="mt-1 text-xs text-[#FFF7EC]/55">{item.provenance}</p>
            </div>
          </button>
        ))}
      </div>

      {activeItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 rounded-xl border border-white/15 bg-[#101010] p-2.5 text-[#FFF7EC] hover:border-[#E7AD4E]"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() =>
              setLightboxIndex((lightboxIndex - 1 + visible.length) % visible.length)
            }
            aria-label="Previous image"
            className="absolute left-3 rounded-xl border border-white/15 bg-[#101010]/80 p-2.5 text-[#FFF7EC] hover:border-[#E7AD4E] sm:left-6"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <div className="w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-[#181615]">
            <div className="relative aspect-video w-full bg-black">
              <Image
                src={activeItem.src}
                alt={activeItem.alt}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 p-4">
              <div>
                <p className="font-display text-xl font-bold text-[#FFF7EC]">
                  {activeItem.title}
                </p>
                <p className="text-xs text-[#FFF7EC]/65">{activeItem.alt}</p>
              </div>
              <span className="text-xs text-[#E7AD4E]">
                {lightboxIndex + 1} / {visible.length}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLightboxIndex((lightboxIndex + 1) % visible.length)}
            aria-label="Next image"
            className="absolute right-3 rounded-xl border border-white/15 bg-[#101010]/80 p-2.5 text-[#FFF7EC] hover:border-[#E7AD4E] sm:right-6"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}
    </div>
  );
}
