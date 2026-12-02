"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Minus, Plus, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart, CartModifierSelection } from "@/context/CartContext";
import { formatPKR } from "@/lib/format";
import type { ModifierGroup } from "@/lib/order-pricing";

interface MenuItemDetailClientProps {
  item: {
    id: string;
    slug: string;
    title: string;
    portion: string;
    pricePKR: number | null;
    imageUrl: string | null;
    isAvailable: boolean;
    isSample: boolean;
    modifiers: ModifierGroup[];
  };
}

export function MenuItemDetailClient({ item }: MenuItemDetailClientProps) {
  const { addItem } = useCart();

  const initialSelections = useMemo(() => {
    const map: Record<string, { option: string; priceDeltaPKR: number }> = {};
    for (const grp of item.modifiers) {
      if (grp.required && grp.options[0]) {
        map[grp.name] = {
          option: grp.options[0].label,
          priceDeltaPKR: grp.options[0].priceDeltaPKR,
        };
      }
    }
    return map;
  }, [item.modifiers]);

  const [selections, setSelections] = useState(initialSelections);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const selectedModifiers: CartModifierSelection[] = useMemo(
    () =>
      Object.entries(selections).map(([group, val]) => ({
        group,
        option: val.option,
        priceDeltaPKR: val.priceDeltaPKR,
      })),
    [selections]
  );

  const unitPricePKR =
    (item.pricePKR ?? 0) +
    selectedModifiers.reduce((sum, m) => sum + m.priceDeltaPKR, 0);

  const canOrder = item.isAvailable && item.pricePKR !== null;

  const handleAdd = () => {
    if (!canOrder || item.pricePKR === null) return;
    addItem({
      menuItemId: item.id,
      slug: item.slug,
      title: item.title,
      portion: item.portion,
      imageUrl: item.imageUrl,
      basePricePKR: item.pricePKR,
      unitPricePKR,
      quantity,
      isSample: item.isSample,
      selectedModifiers,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 3000);
  };

  return (
    <div className="space-y-6">
      {item.modifiers.map((grp) => (
        <div key={grp.name} className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#FFF7EC]">{grp.name}</h3>
            <span className="text-xs text-[#FFF7EC]/55">
              {grp.required ? "Required" : "Optional"}
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {grp.options.map((opt) => {
              const chosen = selections[grp.name]?.option === opt.label;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() =>
                    setSelections((prev) => {
                      if (!grp.required && prev[grp.name]?.option === opt.label) {
                        const copy = { ...prev };
                        delete copy[grp.name];
                        return copy;
                      }
                      return {
                        ...prev,
                        [grp.name]: {
                          option: opt.label,
                          priceDeltaPKR: opt.priceDeltaPKR,
                        },
                      };
                    })
                  }
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition sm:text-sm ${
                    chosen
                      ? "border-[#E7AD4E] bg-[#E7AD4E]/15 text-[#FFF7EC]"
                      : "border-white/15 bg-[#181615] text-[#FFF7EC]/80 hover:border-white/30"
                  }`}
                >
                  <span>{opt.label}</span>
                  <span className="ml-2 shrink-0 font-semibold text-[#E7AD4E]">
                    {opt.priceDeltaPKR > 0 ? `+${formatPKR(opt.priceDeltaPKR)}` : "Included"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {/* Quantity & Price Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#181615] p-4">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-[#FFF7EC]/75">Quantity</span>
          <div className="inline-flex items-center rounded-xl border border-white/15 bg-[#101010]">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="p-2.5 text-[#FFF7EC]/80 hover:text-[#E7AD4E]"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-8 text-center text-sm font-bold text-[#FFF7EC]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(25, q + 1))}
              aria-label="Increase quantity"
              className="p-2.5 text-[#FFF7EC]/80 hover:text-[#E7AD4E]"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs text-[#FFF7EC]/55">Calculated Subtotal</p>
          <p className="text-xl font-bold text-[#E7AD4E]">
            {item.pricePKR !== null
              ? formatPKR(unitPricePKR * quantity)
              : "Pending Price"}
          </p>
        </div>
      </div>

      {/* Add to Cart Button */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={!canOrder}
          onClick={handleAdd}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#C72026] px-6 py-3.5 text-sm font-semibold text-[#FFF7EC] shadow-lg shadow-[#C72026]/25 transition hover:bg-[#b01b21] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {addedFeedback ? (
            <>
              <Check className="h-4 w-4" />
              <span>Added to Cart</span>
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" />
              <span>
                {canOrder ? "Add to Order" : "Currently Unavailable"}
              </span>
            </>
          )}
        </button>

        <Link
          href="/order"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E7AD4E]/40 bg-[#E7AD4E]/10 px-5 py-3.5 text-sm font-semibold text-[#E7AD4E] transition hover:bg-[#E7AD4E] hover:text-[#101010]"
        >
          <span>View Cart &amp; Checkout</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
