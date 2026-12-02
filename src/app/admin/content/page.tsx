"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Save } from "lucide-react";

interface BlockRow {
  key: string;
  title: string;
  body: string;
  ownerApproved: boolean;
}

interface EnquiryRow {
  id: string;
  name: string;
  phone: string;
  subject: string;
  message: string;
  status: "NEW" | "IN_PROGRESS" | "RESOLVED";
}

interface CouponRow {
  id: string;
  code: string;
  description: string;
  discountType: string;
  discountValue: number;
  minOrderPKR: number;
  isActive: boolean;
}

export default function AdminContentPage() {
  const [blocks, setBlocks] = useState<BlockRow[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRow[]>([]);
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [couponForm, setCouponForm] = useState({
    code: "",
    description: "",
    discountType: "PERCENT",
    discountValue: "10",
    minOrderPKR: "1000",
  });

  const load = useCallback(async () => {
    const [bRes, eRes, cRes] = await Promise.all([
      fetch("/api/content"),
      fetch("/api/enquiries"),
      fetch("/api/admin/coupons"),
    ]);
    const [bData, eData, cData] = await Promise.all([bRes.json(), eRes.json(), cRes.json()]);
    setBlocks(bData.blocks ?? []);
    setEnquiries(eData.enquiries ?? []);
    setCoupons(cData.coupons ?? []);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/content").then((r) => r.json()),
      fetch("/api/enquiries").then((r) => r.json()),
      fetch("/api/admin/coupons").then((r) => r.json()),
    ]).then(([bData, eData, cData]) => {
      if (!active) return;
      setBlocks(bData.blocks ?? []);
      setEnquiries(eData.enquiries ?? []);
      setCoupons(cData.coupons ?? []);
    });
    return () => {
      active = false;
    };
  }, []);

  const saveBlock = async (b: BlockRow) => {
    setStatusMsg(null);
    const res = await fetch("/api/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(b),
    });
    if (res.ok) {
      setStatusMsg(`Saved content block "${b.key}".`);
      await load();
    }
  };

  const updateEnquiry = async (id: string, status: EnquiryRow["status"]) => {
    await fetch("/api/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await load();
  };

  const createCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: couponForm.code,
        description: couponForm.description,
        discountType: couponForm.discountType,
        discountValue: Number(couponForm.discountValue),
        minOrderPKR: Number(couponForm.minOrderPKR),
      }),
    });
    if (res.ok) {
      setCouponForm({ code: "", description: "", discountType: "PERCENT", discountValue: "10", minOrderPKR: "1000" });
      setStatusMsg("Coupon created.");
      await load();
    }
  };

  return (
    <div className="space-y-10">
      <div>
        <h2 className="font-display text-3xl font-bold text-[#FFF7EC]">
          Content, Enquiries &amp; Promotions
        </h2>
        {statusMsg && (
          <p className="mt-2 rounded-lg bg-[#25D366]/15 px-3 py-2 text-xs text-[#25D366]">
            {statusMsg}
          </p>
        )}
      </div>

      {/* CMS Blocks */}
      <section className="space-y-4">
        <h3 className="font-display text-2xl font-bold text-[#E7AD4E]">
          Editable Pages &amp; Policies
        </h3>
        {blocks.map((b, idx) => (
          <div key={b.key} className="space-y-3 rounded-2xl border border-white/10 bg-[#181615] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold tracking-wider text-[#F47A20] uppercase">
                {b.key}
              </span>
              <label className="inline-flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={b.ownerApproved}
                  onChange={(e) => {
                    const copy = [...blocks];
                    copy[idx] = { ...b, ownerApproved: e.target.checked };
                    setBlocks(copy);
                  }}
                />
                Owner Approved Copy
              </label>
            </div>
            <input
              value={b.title}
              onChange={(e) => {
                const copy = [...blocks];
                copy[idx] = { ...b, title: e.target.value };
                setBlocks(copy);
              }}
              className="w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-sm text-[#FFF7EC]"
            />
            <textarea
              rows={3}
              value={b.body}
              onChange={(e) => {
                const copy = [...blocks];
                copy[idx] = { ...b, body: e.target.value };
                setBlocks(copy);
              }}
              className="w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#FFF7EC]"
            />
            <button
              type="button"
              onClick={() => saveBlock(b)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C72026] px-4 py-2 text-xs font-semibold text-[#FFF7EC]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Block
            </button>
          </div>
        ))}
      </section>

      {/* Promotions / Coupons */}
      <section className="space-y-4 rounded-2xl border border-white/10 bg-[#181615] p-6">
        <h3 className="font-display text-2xl font-bold text-[#E7AD4E]">
          Promotions &amp; Coupons (Active only when enabled in Settings)
        </h3>
        <form onSubmit={createCoupon} className="grid gap-3 sm:grid-cols-5">
          <input
            required
            placeholder="CODE"
            value={couponForm.code}
            onChange={(e) => setCouponForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
            className="rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-xs"
          />
          <input
            required
            placeholder="Description"
            value={couponForm.description}
            onChange={(e) => setCouponForm((p) => ({ ...p, description: e.target.value }))}
            className="rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-xs"
          />
          <select
            value={couponForm.discountType}
            onChange={(e) => setCouponForm((p) => ({ ...p, discountType: e.target.value }))}
            className="rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-xs"
          >
            <option value="PERCENT">Percent %</option>
            <option value="FIXED_PKR">Fixed PKR</option>
          </select>
          <input
            type="number"
            required
            placeholder="Value"
            value={couponForm.discountValue}
            onChange={(e) => setCouponForm((p) => ({ ...p, discountValue: e.target.value }))}
            className="rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#E7AD4E] px-3 py-2 text-xs font-bold text-[#101010]"
          >
            Add Coupon
          </button>
        </form>

        <div className="space-y-2 text-xs">
          {coupons.map((c) => (
            <div key={c.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#101010] p-3">
              <span>
                <strong className="text-[#E7AD4E]">{c.code}</strong> — {c.description} ({c.discountValue}{" "}
                {c.discountType})
              </span>
              <button
                type="button"
                onClick={async () => {
                  await fetch("/api/admin/coupons", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id: c.id, isActive: !c.isActive }),
                  });
                  await load();
                }}
                className="rounded border border-white/15 px-2.5 py-1"
              >
                {c.isActive ? "Active" : "Paused"}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Customer Enquiries */}
      <section className="space-y-3">
        <h3 className="font-display text-2xl font-bold text-[#E7AD4E]">
          Contact Enquiries ({enquiries.length})
        </h3>
        {enquiries.length === 0 ? (
          <p className="text-xs text-[#FFF7EC]/60">No contact enquiries submitted yet.</p>
        ) : (
          enquiries.map((eq) => (
            <div key={eq.id} className="rounded-2xl border border-white/10 bg-[#181615] p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-sm text-[#FFF7EC]">
                  {eq.subject} — {eq.name} ({eq.phone})
                </strong>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-bold text-[#E7AD4E]">
                  {eq.status}
                </span>
              </div>
              <p className="mt-2 text-[#FFF7EC]/80">{eq.message}</p>
              <div className="mt-3 flex gap-2">
                {(["IN_PROGRESS", "RESOLVED"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => updateEnquiry(eq.id, s)}
                    className="rounded-lg border border-white/15 bg-[#101010] px-2.5 py-1 hover:border-[#E7AD4E]"
                  >
                    Mark {s}
                  </button>
                ))}
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
