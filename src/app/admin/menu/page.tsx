"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { formatPKR } from "@/lib/format";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
}

interface MenuRow {
  id: string;
  title: string;
  titleUrdu: string | null;
  slug: string;
  categoryId: string;
  description: string;
  portion: string;
  pricePKR: number | null;
  prepMinutes: number;
  imageUrl: string | null;
  isAvailable: boolean;
  published: boolean;
  isSample: boolean;
  featured: boolean;
  category: { name: string };
}

const VERIFIED_ASSETS = [
  { label: "None (Pending Upload)", value: "" },
  { label: "Signature Whole Chicken Sajji", value: "/assets/menu/signature-whole-chicken-sajji.webp" },
  { label: "Twin Whole Sajji Family Feast", value: "/assets/menu/twin-sajji-family-dastarkhwan.webp" },
  { label: "Charcoal-Basted Hanging Sajji", value: "/assets/menu/charcoal-hanging-sajji-special.webp" },
  { label: "Half Chicken Sajji Portion", value: "/assets/menu/half-chicken-sajji-portion.webp" },
  { label: "Aromatic Sajji Pulao Rice", value: "/assets/menu/zafrani-sajji-pulao-platter.webp" },
  { label: "Tandoori Naan & Chutney Basket", value: "/assets/menu/tandoori-naan-chutney-basket.webp" },
  { label: "Charcoal Chicken Seekh Kabab", value: "/assets/menu/charcoal-chicken-seekh-kabab.webp" },
  { label: "Mint Chutney & Zeera Raita Duo", value: "/assets/menu/mint-chutney-raita-duo.webp" },
  { label: "Fresh Mint Lime Cooler", value: "/assets/menu/fresh-lime-soda-mint.webp" },
];

export default function AdminMenuPage() {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [items, setItems] = useState<MenuRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [newItem, setNewItem] = useState({
    title: "",
    slug: "",
    categoryId: "",
    description: "",
    portion: "1 Portion",
    pricePKR: "1200",
    prepMinutes: "25",
    imageUrl: "",
    isSample: true,
    published: true,
    featured: false,
  });

  const load = useCallback(async () => {
    const res = await fetch("/api/menu?all=1");
    const data = await res.json();
    if (res.ok) {
      setCategories(data.categories ?? []);
      setItems(data.items ?? []);
      if (data.categories?.[0]) {
        setNewItem((prev) => ({
          ...prev,
          categoryId: prev.categoryId || data.categories[0].id,
        }));
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/menu?all=1")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setCategories(data.categories ?? []);
        setItems(data.items ?? []);
        if (data.categories?.[0]) {
          setNewItem((prev) => ({
            ...prev,
            categoryId: prev.categoryId || data.categories[0].id,
          }));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    const res = await fetch("/api/menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newItem,
        pricePKR: newItem.pricePKR ? Number(newItem.pricePKR) : null,
        prepMinutes: Number(newItem.prepMinutes) || 25,
        imageUrl: newItem.imageUrl || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErr(data.error ?? "Failed to add dish.");
      return;
    }
    setMsg(`Created "${data.item.title}"`);
    setNewItem((p) => ({
      ...p,
      title: "",
      slug: "",
      description: "",
    }));
    await load();
  };

  const quickPatch = async (id: string, patch: Record<string, unknown>) => {
    setMsg(null);
    setErr(null);
    const res = await fetch(`/api/menu/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      setErr(data.error ?? "Update failed");
      return;
    }
    setMsg("Menu item updated.");
    await load();
  };

  const handleDelete = async (id: string) => {
    setMsg(null);
    setErr(null);
    const res = await fetch(`/api/menu/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setErr(data.error ?? "Unable to delete.");
      return;
    }
    setMsg("Menu item deleted.");
    await load();
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-3xl font-bold text-[#FFF7EC]">
          Menu &amp; Media Manager
        </h2>
        <p className="text-xs text-[#FFF7EC]/65">
          Manage dishes, PKR prices, availability, and uncheck SAMPLE once owner-confirmed.
        </p>
      </div>

      {msg && (
        <div className="rounded-xl border border-[#25D366]/40 bg-[#25D366]/10 p-3 text-xs text-[#FFF7EC]">
          {msg}
        </div>
      )}
      {err && (
        <div className="rounded-xl border border-[#C72026]/50 bg-[#C72026]/15 p-3 text-xs text-[#FFF7EC]">
          {err}
        </div>
      )}

      {/* Create Form */}
      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-2xl border border-white/10 bg-[#181615] p-6"
      >
        <h3 className="font-display text-xl font-bold text-[#E7AD4E]">
          Add Menu Item
        </h3>

        <div className="grid gap-3 sm:grid-cols-3">
          <input
            required
            placeholder="Dish Title"
            value={newItem.title}
            onChange={(e) => {
              const title = e.target.value;
              const slug = title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/(^-|-$)/g, "");
              setNewItem((p) => ({ ...p, title, slug }));
            }}
            className="rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#FFF7EC]"
          />
          <input
            required
            placeholder="url-slug"
            value={newItem.slug}
            onChange={(e) => setNewItem((p) => ({ ...p, slug: e.target.value }))}
            className="rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#FFF7EC]"
          />
          <select
            value={newItem.categoryId}
            onChange={(e) => setNewItem((p) => ({ ...p, categoryId: e.target.value }))}
            className="rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#FFF7EC]"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <input
            required
            placeholder="Portion (e.g. Whole Chicken)"
            value={newItem.portion}
            onChange={(e) => setNewItem((p) => ({ ...p, portion: e.target.value }))}
            className="rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#FFF7EC]"
          />
          <input
            type="number"
            placeholder="Price PKR"
            value={newItem.pricePKR}
            onChange={(e) => setNewItem((p) => ({ ...p, pricePKR: e.target.value }))}
            className="rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#FFF7EC]"
          />
          <select
            value={newItem.imageUrl}
            onChange={(e) => setNewItem((p) => ({ ...p, imageUrl: e.target.value }))}
            className="rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#FFF7EC]"
          >
            {VERIFIED_ASSETS.map((a) => (
              <option key={a.label} value={a.value}>
                {a.label}
              </option>
            ))}
          </select>
        </div>

        <textarea
          required
          rows={2}
          placeholder="Dish description..."
          value={newItem.description}
          onChange={(e) => setNewItem((p) => ({ ...p, description: e.target.value }))}
          className="w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#FFF7EC]"
        />

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={newItem.isSample}
              onChange={(e) => setNewItem((p) => ({ ...p, isSample: e.target.checked }))}
            />
            Label SAMPLE
          </label>
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={newItem.published}
              onChange={(e) => setNewItem((p) => ({ ...p, published: e.target.checked }))}
            />
            Published
          </label>
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={newItem.featured}
              onChange={(e) => setNewItem((p) => ({ ...p, featured: e.target.checked }))}
            />
            Featured on Home
          </label>

          <button
            type="submit"
            className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#C72026] px-4 py-2 text-xs font-semibold text-[#FFF7EC] hover:bg-[#b01b21]"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Item
          </button>
        </div>
      </form>

      {/* Catalog List */}
      {loading ? (
        <p className="text-sm text-[#FFF7EC]/65">Loading menu catalog...</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#181615] p-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-[#FFF7EC]">{item.title}</span>
                  <span className="text-xs text-[#FFF7EC]/55">({item.category.name})</span>
                  {item.isSample && (
                    <span className="rounded bg-[#F47A20]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#F47A20]">
                      SAMPLE
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#E7AD4E]">{formatPKR(item.pricePKR)} • {item.portion}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => quickPatch(item.id, { isAvailable: !item.isAvailable })}
                  className="rounded-lg border border-white/15 bg-[#101010] px-2.5 py-1.5 hover:border-[#E7AD4E]"
                >
                  {item.isAvailable ? "In Stock" : "Out of Stock"}
                </button>
                <button
                  type="button"
                  onClick={() => quickPatch(item.id, { isSample: !item.isSample })}
                  className="rounded-lg border border-white/15 bg-[#101010] px-2.5 py-1.5 hover:border-[#E7AD4E]"
                >
                  {item.isSample ? "Mark Verified" : "Mark Sample"}
                </button>
                <button
                  type="button"
                  onClick={() => quickPatch(item.id, { published: !item.published })}
                  className="rounded-lg border border-white/15 bg-[#101010] px-2.5 py-1.5 hover:border-[#E7AD4E]"
                >
                  {item.published ? "Published" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() => quickPatch(item.id, { featured: !item.featured })}
                  className="rounded-lg border border-white/15 bg-[#101010] px-2.5 py-1.5 hover:border-[#E7AD4E]"
                >
                  {item.featured ? "★ Featured" : "☆ Feature"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = window.prompt("New Price (PKR):", String(item.pricePKR ?? ""));
                    if (next !== null && next.trim() !== "") {
                      quickPatch(item.id, { pricePKR: Number(next) });
                    }
                  }}
                  aria-label={`Edit price for ${item.title}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#E7AD4E]/15 px-2.5 py-1.5 font-semibold text-[#E7AD4E]"
                >
                  <Save className="h-3 w-3" />
                  Price
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  aria-label={`Delete ${item.title}`}
                  className="rounded-lg p-1.5 text-[#FFF7EC]/55 hover:text-[#C72026]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
