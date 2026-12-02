"use client";

import React, { useState } from "react";
import { Search, CheckCircle2, Clock } from "lucide-react";
import { formatKarachiDateTime, formatPKR } from "@/lib/format";

interface TrackedOrder {
  orderCode: string;
  status: string;
  orderMode: string;
  paymentMethod: string;
  paymentStatus: string;
  pickupTime: string | null;
  subtotalPKR: number;
  deliveryFeePKR: number;
  taxPKR: number;
  discountPKR: number;
  totalPKR: number;
  isDemo: boolean;
  createdAt: string;
  items: Array<{
    id: string;
    titleSnapshot: string;
    portionSnapshot: string;
    quantity: number;
    lineTotalPKR: number;
  }>;
  statusHistory: Array<{
    id: string;
    toStatus: string;
    note: string | null;
    createdAt: string;
  }>;
}

export function TrackOrderClient() {
  const [orderCode, setOrderCode] = useState("");
  const [phoneLast4, setPhoneLast4] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackedOrder | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderCode: orderCode.trim().toUpperCase(),
          phoneLast4: phoneLast4.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Order not found.");
      } else {
        setResult(data.order);
      }
    } catch {
      setError("Network error while looking up order.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleTrack}
        className="grid gap-4 rounded-2xl border border-white/10 bg-[#181615] p-6 sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-5">
          <label htmlFor="orderCode" className="mb-1.5 block text-xs font-medium text-[#FFF7EC]/80">
            Order Reference Code *
          </label>
          <input
            id="orderCode"
            required
            value={orderCode}
            onChange={(e) => setOrderCode(e.target.value.toUpperCase())}
            placeholder="e.g. AZP-261203-1042AB"
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-4">
          <label htmlFor="phoneLast4" className="mb-1.5 block text-xs font-medium text-[#FFF7EC]/80">
            Last 4 Digits of Phone *
          </label>
          <input
            id="phoneLast4"
            required
            maxLength={4}
            pattern="\d{4}"
            value={phoneLast4}
            onChange={(e) => setPhoneLast4(e.target.value.replace(/\D/g, ""))}
            placeholder="e.g. 9156"
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C72026] px-4 py-2.5 text-sm font-semibold text-[#FFF7EC] transition hover:bg-[#b01b21] disabled:opacity-50"
          >
            <Search className="h-4 w-4" />
            <span>{loading ? "Checking..." : "Track Order"}</span>
          </button>
        </div>
      </form>

      {error && (
        <div role="alert" className="rounded-xl border border-[#C72026]/50 bg-[#C72026]/15 p-4 text-sm">
          {error}
        </div>
      )}

      {result && (
        <div className="rounded-2xl border border-[#E7AD4E]/35 bg-[#181615] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <p className="text-xs text-[#E7AD4E] uppercase">Order Reference</p>
              <h2 className="font-display text-3xl font-bold text-[#FFF7EC]">
                {result.orderCode}
              </h2>
              <p className="text-xs text-[#FFF7EC]/60">
                Placed {formatKarachiDateTime(result.createdAt)} • {result.orderMode}
              </p>
            </div>
            <span className="rounded-full bg-[#C72026]/20 px-4 py-1.5 text-xs font-bold text-[#E7AD4E] uppercase">
              {result.status}
            </span>
          </div>

          <div className="mt-6 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider text-[#E7AD4E] uppercase">
              Status Timeline
            </h3>
            <ul className="space-y-3">
              {result.statusHistory.map((step) => (
                <li key={step.id} className="flex items-start gap-3 text-sm">
                  {step.toStatus === "COMPLETED" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#25D366]" />
                  ) : (
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#F47A20]" />
                  )}
                  <div>
                    <p className="font-semibold text-[#FFF7EC]">
                      {step.toStatus}{" "}
                      <span className="ml-2 text-xs font-normal text-[#FFF7EC]/55">
                        {formatKarachiDateTime(step.createdAt)}
                      </span>
                    </p>
                    {step.note && (
                      <p className="text-xs text-[#FFF7EC]/70">{step.note}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 border-t border-white/10 pt-4">
            <div className="space-y-2 text-sm">
              {result.items.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span>
                    {item.quantity} × {item.titleSnapshot}
                  </span>
                  <span className="text-[#E7AD4E]">{formatPKR(item.lineTotalPKR)}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-between border-t border-white/10 pt-3 text-base font-bold text-[#E7AD4E]">
              <span>Total</span>
              <span>{formatPKR(result.totalPKR)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
