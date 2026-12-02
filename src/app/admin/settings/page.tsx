"use client";

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";

interface SettingsPayload {
  restaurantName: string;
  tagline: string;
  routingProviderLabel: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  isContactVerified: boolean;
  verifiedPhone: string | null;
  verifiedEmail: string | null;
  verifiedAddress: string | null;
  city: string | null;
  mapVerified: boolean;
  hoursVerified: boolean;
  tableCapacityTotal: number | null;
  maxPartySize: number;
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  deliveryFeePKR: number;
  minOrderPKR: number;
  taxPercent: number;
  promotionsEnabled: boolean;
  menuSampleMode: boolean;
}

export default function AdminSettingsPage() {
  const [form, setForm] = useState<SettingsPayload | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => setForm(d.settings));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setMessage(null);
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const data = await res.json();
      setForm(data.settings);
      setMessage("Restaurant settings updated and logged.");
    }
    setSaving(false);
  };

  if (!form) return <p className="text-sm text-[#FFF7EC]/65">Loading settings...</p>;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-bold text-[#FFF7EC]">
          Restaurant &amp; Verification Settings
        </h2>
        <p className="text-xs text-[#FFF7EC]/65">
          Replace temporary DigiFormation contact routing, verify address &amp; hours, and
          configure ordering fees.
        </p>
      </div>

      {message && (
        <div className="rounded-xl border border-[#25D366]/40 bg-[#25D366]/10 p-3 text-xs text-[#25D366]">
          {message}
        </div>
      )}

      <div className="grid gap-4 rounded-2xl border border-white/10 bg-[#181615] p-6 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs text-[#FFF7EC]/75">Restaurant Name</label>
          <input
            value={form.restaurantName}
            onChange={(e) => setForm({ ...form, restaurantName: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#FFF7EC]/75">Tagline</label>
          <input
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#FFF7EC]/75">WhatsApp Digits (923...)</label>
          <input
            value={form.whatsappNumber}
            onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#FFF7EC]/75">WhatsApp Display</label>
          <input
            value={form.whatsappDisplay}
            onChange={(e) => setForm({ ...form, whatsappDisplay: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#FFF7EC]/75">Verified Restaurant Phone</label>
          <input
            value={form.verifiedPhone ?? ""}
            onChange={(e) => setForm({ ...form, verifiedPhone: e.target.value || null })}
            placeholder="Leave blank until owner verifies"
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#FFF7EC]/75">Verified Restaurant Email</label>
          <input
            type="email"
            value={form.verifiedEmail ?? ""}
            onChange={(e) => setForm({ ...form, verifiedEmail: e.target.value || null })}
            placeholder="Leave blank until owner verifies"
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs text-[#FFF7EC]/75">Verified Street Address</label>
          <input
            value={form.verifiedAddress ?? ""}
            onChange={(e) => setForm({ ...form, verifiedAddress: e.target.value || null })}
            placeholder="Leave blank until owner verifies"
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 rounded-2xl border border-white/10 bg-[#181615] p-6 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs text-[#FFF7EC]/75">Delivery Fee (PKR)</label>
          <input
            type="number"
            value={form.deliveryFeePKR}
            onChange={(e) => setForm({ ...form, deliveryFeePKR: Number(e.target.value) })}
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#FFF7EC]/75">Min Order (PKR)</label>
          <input
            type="number"
            value={form.minOrderPKR}
            onChange={(e) => setForm({ ...form, minOrderPKR: Number(e.target.value) })}
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#FFF7EC]/75">Tax %</label>
          <input
            type="number"
            value={form.taxPercent}
            onChange={(e) => setForm({ ...form, taxPercent: Number(e.target.value) })}
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-3 rounded-2xl border border-white/10 bg-[#181615] p-6 text-xs sm:grid-cols-2">
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.pickupEnabled}
            onChange={(e) => setForm({ ...form, pickupEnabled: e.target.checked })}
          />
          Enable Counter Pickup Ordering
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.deliveryEnabled}
            onChange={(e) => setForm({ ...form, deliveryEnabled: e.target.checked })}
          />
          Enable Local Delivery Mode
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.promotionsEnabled}
            onChange={(e) => setForm({ ...form, promotionsEnabled: e.target.checked })}
          />
          Enable Promo Coupons at Checkout
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.menuSampleMode}
            onChange={(e) => setForm({ ...form, menuSampleMode: e.target.checked })}
          />
          Show Pre-Launch SAMPLE Menu Banner
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.isContactVerified}
            onChange={(e) => setForm({ ...form, isContactVerified: e.target.checked })}
          />
          Direct Restaurant Contact Verified
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.hoursVerified}
            onChange={(e) => setForm({ ...form, hoursVerified: e.target.checked })}
          />
          Opening Hours Verified
        </label>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-xl bg-[#C72026] px-6 py-3 text-sm font-semibold text-[#FFF7EC] hover:bg-[#b01b21] disabled:opacity-50"
      >
        <Save className="h-4 w-4" />
        <span>{saving ? "Saving..." : "Save Settings"}</span>
      </button>
    </form>
  );
}
