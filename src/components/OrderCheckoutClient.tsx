"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2, Minus, Plus, ShieldCheck, ShoppingBag, MessageCircle } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPKR } from "@/lib/format";
import { buildWhatsAppOrderHref } from "@/lib/whatsapp-order";

interface OrderCheckoutClientProps {
  settings: {
    pickupEnabled: boolean;
    deliveryEnabled: boolean;
    deliveryFeePKR: number;
    minOrderPKR: number;
    taxPercent: number;
    promotionsEnabled: boolean;
    menuSampleMode: boolean;
    whatsappNumber: string;
  };
  defaultUser?: {
    name: string;
    email: string;
  } | null;
}

export function OrderCheckoutClient({
  settings,
  defaultUser,
}: OrderCheckoutClientProps) {
  const router = useRouter();
  const { items, subtotalPKR, isHydrated, updateQuantity, removeItem, clearCart } =
    useCart();

  const initialMode = settings.pickupEnabled
    ? "PICKUP"
    : settings.deliveryEnabled
    ? "DELIVERY"
    : "ENQUIRY";

  const [orderMode, setOrderMode] = useState<"PICKUP" | "DELIVERY" | "ENQUIRY">(
    initialMode
  );
  const [customerName, setCustomerName] = useState(defaultUser?.name ?? "");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState(defaultUser?.email ?? "");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [pickupTime, setPickupTime] = useState("In 30–40 minutes");
  const [notes, setNotes] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [idempotencyKey, setIdempotencyKey] = useState("");

  useEffect(() => {
    const key =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    Promise.resolve().then(() => setIdempotencyKey(key));
  }, []);

  const deliveryFee = orderMode === "DELIVERY" ? settings.deliveryFeePKR : 0;
  const taxPKR = Math.round((subtotalPKR * settings.taxPercent) / 100);
  const totalPKR = subtotalPKR + deliveryFee + taxPKR;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    const safeKey =
      idempotencyKey ||
      (typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `ord-${Date.now()}`);

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey: safeKey,
          customerName,
          customerPhone,
          customerEmail,
          orderMode,
          deliveryAddress: orderMode === "DELIVERY" ? deliveryAddress : undefined,
          pickupTime: orderMode !== "DELIVERY" ? pickupTime : undefined,
          notes,
          couponCode: settings.promotionsEnabled ? couponCode : undefined,
          items: items.map((i) => ({
            menuItemId: i.menuItemId,
            quantity: i.quantity,
            selectedModifiers: i.selectedModifiers.map((m) => ({
              group: m.group,
              option: m.option,
            })),
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to submit order.");
        setSubmitting(false);
        return;
      }

      clearCart();
      router.push(
        `/order/confirmation/${encodeURIComponent(data.order.orderCode)}?token=${encodeURIComponent(
          data.accessToken
        )}`
      );
    } catch {
      setError("Network error while placing order. Please try again.");
      setSubmitting(false);
    }
  };

  if (!isHydrated) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#181615] p-10 text-center text-sm text-[#FFF7EC]/65">
        Loading your order cart...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-white/10 bg-[#181615] p-12 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-[#E7AD4E]/60" />
        <h2 className="font-display mt-4 text-3xl font-bold text-[#FFF7EC]">
          Your Order Cart Is Empty
        </h2>
        <p className="mt-2 text-sm text-[#FFF7EC]/70">
          Add whole chicken Sajji, rice platters, or tandoori naan from our menu to place a
          pickup or order request.
        </p>
        <Link
          href="/menu"
          className="mt-6 inline-flex rounded-xl bg-[#C72026] px-6 py-3 text-sm font-semibold text-[#FFF7EC] transition hover:bg-[#b01b21]"
        >
          Browse Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Cart Items */}
      <div className="space-y-4 lg:col-span-7">
        <div className="rounded-2xl border border-white/10 bg-[#181615] p-6">
          <h2 className="font-display text-2xl font-bold text-[#FFF7EC]">
            Order Summary ({items.reduce((a, b) => a + b.quantity, 0)} items)
          </h2>

          <div className="mt-5 divide-y divide-white/10">
            {items.map((item) => (
              <div
                key={item.key}
                className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/menu/${item.slug}`}
                      className="font-semibold text-[#FFF7EC] hover:text-[#E7AD4E]"
                    >
                      {item.title}
                    </Link>
                    {item.isSample && (
                      <span className="rounded-full bg-[#F47A20]/20 px-2 py-0.5 text-[10px] font-bold text-[#F47A20]">
                        SAMPLE
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#FFF7EC]/60">{item.portion}</p>
                  {item.selectedModifiers.length > 0 && (
                    <p className="mt-1 text-xs text-[#E7AD4E]/85">
                      {item.selectedModifiers.map((m) => `${m.group}: ${m.option}`).join(" • ")}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-[#FFF7EC]/75">
                    {formatPKR(item.unitPricePKR)} each
                  </p>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <div className="inline-flex items-center rounded-lg border border-white/15 bg-[#101010]">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity - 1)}
                      aria-label={`Decrease ${item.title}`}
                      className="p-2 text-[#FFF7EC]/80 hover:text-[#E7AD4E]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-7 text-center text-xs font-bold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity + 1)}
                      aria-label={`Increase ${item.title}`}
                      className="p-2 text-[#FFF7EC]/80 hover:text-[#E7AD4E]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="min-w-24 text-right text-sm font-bold text-[#E7AD4E]">
                    {formatPKR(item.unitPricePKR * item.quantity)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeItem(item.key)}
                    aria-label={`Remove ${item.title}`}
                    className="rounded-lg p-2 text-[#FFF7EC]/55 hover:bg-white/5 hover:text-[#C72026]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-sm">
            <div className="flex justify-between text-[#FFF7EC]/75">
              <span>Subtotal</span>
              <span>{formatPKR(subtotalPKR)}</span>
            </div>
            {orderMode === "DELIVERY" && (
              <div className="flex justify-between text-[#FFF7EC]/75">
                <span>Delivery Fee</span>
                <span>{formatPKR(deliveryFee)}</span>
              </div>
            )}
            {settings.taxPercent > 0 && (
              <div className="flex justify-between text-[#FFF7EC]/75">
                <span>Tax ({settings.taxPercent}%)</span>
                <span>{formatPKR(taxPKR)}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 text-base font-bold text-[#E7AD4E]">
              <span>Estimated Total (Server Verified)</span>
              <span>{formatPKR(totalPKR)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-white/10 bg-[#181615] p-6 lg:col-span-5"
      >
        <h2 className="font-display text-2xl font-bold text-[#FFF7EC]">
          Order Mode &amp; Contact Details
        </h2>

        <div className="space-y-2">
          <label className="text-xs font-semibold tracking-wider text-[#E7AD4E] uppercase">
            Fulfillment Mode
          </label>
          <div className="grid gap-2 sm:grid-cols-2">
            {settings.pickupEnabled && (
              <button
                type="button"
                onClick={() => setOrderMode("PICKUP")}
                className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                  orderMode === "PICKUP"
                    ? "border-[#E7AD4E] bg-[#E7AD4E]/15 text-[#FFF7EC]"
                    : "border-white/15 bg-[#101010] text-[#FFF7EC]/75"
                }`}
              >
                Counter Pickup
                <span className="block text-[11px] font-normal text-[#FFF7EC]/60">
                  Cash on Pickup
                </span>
              </button>
            )}

            {settings.deliveryEnabled && (
              <button
                type="button"
                onClick={() => setOrderMode("DELIVERY")}
                className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                  orderMode === "DELIVERY"
                    ? "border-[#E7AD4E] bg-[#E7AD4E]/15 text-[#FFF7EC]"
                    : "border-white/15 bg-[#101010] text-[#FFF7EC]/75"
                }`}
              >
                Local Delivery
                <span className="block text-[11px] font-normal text-[#FFF7EC]/60">
                  Cash on Delivery
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setOrderMode("ENQUIRY")}
              className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                orderMode === "ENQUIRY"
                  ? "border-[#E7AD4E] bg-[#E7AD4E]/15 text-[#FFF7EC]"
                  : "border-white/15 bg-[#101010] text-[#FFF7EC]/75"
              }`}
            >
              Order Enquiry Request
              <span className="block text-[11px] font-normal text-[#FFF7EC]/60">
                Confirm via kitchen callback
              </span>
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label htmlFor="customerName" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
              Full Name *
            </label>
            <input
              id="customerName"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Hamza Tariq"
              className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="customerPhone" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
              Mobile Number (+92 or 03XX) *
            </label>
            <input
              id="customerPhone"
              type="tel"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="+92 321 5099156"
              className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="customerEmail" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
              Email (Optional)
            </label>
            <input
              id="customerEmail"
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
            />
          </div>

          {orderMode === "DELIVERY" ? (
            <div>
              <label htmlFor="deliveryAddress" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
                Delivery Address *
              </label>
              <textarea
                id="deliveryAddress"
                required
                rows={2}
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="House, street, sector/block, landmark"
                className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
              />
            </div>
          ) : (
            <div>
              <label htmlFor="pickupTime" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
                Preferred Pickup / Timing (Asia/Karachi)
              </label>
              <input
                id="pickupTime"
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
              />
            </div>
          )}

          {settings.promotionsEnabled && (
            <div>
              <label htmlFor="couponCode" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
                Promo Code (Optional)
              </label>
              <input
                id="couponCode"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Enter coupon"
                className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label htmlFor="notes" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
              Allergy or Kitchen Notes
            </label>
            <textarea
              id="notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Spice level, cut preference, or allergy notes"
              className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-white/10 bg-[#101010] p-3 text-xs text-[#FFF7EC]/75">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#E7AD4E]" />
          <span>
            No online card charge is collected on this website. Payment is settled in person (
            {orderMode === "DELIVERY"
              ? "Cash on Delivery"
              : orderMode === "PICKUP"
              ? "Cash on Pickup"
              : "Confirmed with Kitchen"}
            ) once your order reference is accepted.
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[#C72026]/60 bg-[#C72026]/15 p-3 text-xs text-[#FFF7EC]"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-[#C72026] px-6 py-3.5 text-sm font-semibold text-[#FFF7EC] shadow-lg shadow-[#C72026]/30 transition hover:bg-[#b01b21] disabled:opacity-50"
        >
          {submitting
            ? "Submitting Order..."
            : `Save Order Reference (${formatPKR(totalPKR)})`}
        </button>

        <button
          type="button"
          onClick={() => {
            setError(null);
            if (!customerName.trim() || !customerPhone.trim()) {
              setError("Enter your name and Pakistani mobile number before opening WhatsApp.");
              return;
            }
            if (orderMode === "DELIVERY" && deliveryAddress.trim().length < 8) {
              setError("Enter a complete delivery address before opening WhatsApp.");
              return;
            }
            const href = buildWhatsAppOrderHref(settings.whatsappNumber, {
              customerName: customerName.trim(),
              customerPhone: customerPhone.trim(),
              orderMode,
              pickupTime: orderMode !== "DELIVERY" ? pickupTime : undefined,
              deliveryAddress: orderMode === "DELIVERY" ? deliveryAddress.trim() : undefined,
              notes: notes.trim() || undefined,
              items: items.map((i) => ({
                title: i.title,
                portion: i.portion,
                quantity: i.quantity,
                lineTotalPKR: i.unitPricePKR * i.quantity,
                modifiers: i.selectedModifiers.map((m) => `${m.group}: ${m.option}`),
                isSample: i.isSample,
              })),
              subtotalPKR,
              deliveryFeePKR: deliveryFee,
              taxPKR,
              totalPKR,
            });
            window.open(href, "_blank", "noopener,noreferrer");
          }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#25D366]/60 bg-[#25D366]/12 px-5 py-3 text-sm font-semibold text-[#25D366] transition hover:bg-[#25D366] hover:text-[#101010]"
        >
          <MessageCircle className="h-4 w-4" />
          <span>Open Formatted Order in WhatsApp</span>
        </button>
        <p className="text-center text-[11px] leading-snug text-[#FFF7EC]/55">
          Clicking WhatsApp opens a pre-filled message with your items and total; your WhatsApp
          order is only sent once you press Send inside WhatsApp.
        </p>
      </form>
    </div>
  );
}
