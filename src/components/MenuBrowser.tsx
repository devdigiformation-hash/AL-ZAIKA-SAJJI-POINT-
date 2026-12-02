"use client";

import React, { useMemo, useState } from "react";
import { Search, ShieldAlert } from "lucide-react";
import { MenuCard, MenuCardItem } from "./MenuCard";

interface CategoryOption {
  id: string;
  slug: string;
  name: string;
  nameUrdu: string | null;
  description: string | null;
}

interface MenuBrowserProps {
  categories: CategoryOption[];
  items: MenuCardItem[];
  menuSampleMode: boolean;
}

export function MenuBrowser({
  categories,
  items,
  menuSampleMode,
}: MenuBrowserProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [query, setQuery] = useState<string>("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (activeCategory !== "all" && item.category.slug !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.name.toLowerCase().includes(q)
      );
    });
  }, [items, activeCategory, query]);

  return (
    <div className="space-y-8">
      {menuSampleMode && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#F47A20]/40 bg-[#F47A20]/10 p-4 text-sm text-[#FFF7EC]/90">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#F47A20]" />
          <div>
            <p className="font-semibold text-[#E7AD4E]">
              Sample Menu &amp; Indicative PKR Pricing
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-[#FFF7EC]/80 sm:text-sm">
              Entries badged <span className="font-bold text-[#F47A20]">SAMPLE</span> are sample
              dishes and indicative prices pending final owner confirmation in the Admin Panel.
            </p>
          </div>
        </div>
      )}

      {/* Search + Category Filter Tabs */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Menu categories"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "all"}
            onClick={() => setActiveCategory("all")}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              activeCategory === "all"
                ? "bg-[#C72026] text-[#FFF7EC]"
                : "border border-white/15 bg-[#181615] text-[#FFF7EC]/80 hover:border-[#E7AD4E]/50"
            }`}
          >
            All Items ({items.length})
          </button>
          {categories.map((cat) => {
            const count = items.filter((i) => i.category.slug === cat.slug).length;
            if (count === 0) return null;
            const active = activeCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat.slug)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? "bg-[#C72026] text-[#FFF7EC]"
                    : "border border-white/15 bg-[#181615] text-[#FFF7EC]/80 hover:border-[#E7AD4E]/50"
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#FFF7EC]/45" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Sajji, rice, naan..."
            aria-label="Search menu items"
            className="w-full rounded-xl border border-white/15 bg-[#181615] py-2.5 pr-4 pl-10 text-sm text-[#FFF7EC] placeholder:text-[#FFF7EC]/45 focus:border-[#E7AD4E] focus:outline-none"
          />
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#181615] p-12 text-center">
          <p className="font-display text-2xl font-bold text-[#FFF7EC]">
            No matching dishes found
          </p>
          <p className="mt-2 text-sm text-[#FFF7EC]/65">
            Try clearing your search or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory("all");
              setQuery("");
            }}
            className="mt-5 rounded-xl bg-[#E7AD4E] px-5 py-2.5 text-sm font-semibold text-[#101010]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
