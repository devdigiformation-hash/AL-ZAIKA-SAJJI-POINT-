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
  mapLatitude: number | null;
  mapLongitude: number | null;
  mapVerified: boolean;
  hoursVerified: boolean;
  openingHours: unknown;
  tableCapacityTotal: number | null;
  maxPartySize: number;
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  deliveryRadiusKm: number | null;
  deliveryFeePKR: number;
  minOrderPKR: number;
  taxPercent: number;
  promotionsEnabled: boolean;
  menuSampleMode: boolean;
}

export default function AdminSettingsPage() {
  const [form, setForm] = useState<SettingsPayload | null>(null);
  const [hoursJson, setHoursJson] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        if (!active || !d.settings) return;
        setForm(d.settings);
        setHoursJson(
          d.settings.openingHours ? JSON.stringify(d.settings.openingHours, null, 2) : ""
        );
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setMessage(null);
    setError(null);

    let parsedHours: unknown = form.openingHours;
    if (hoursJson.trim()) {
      try {
        parsedHours = JSON.parse(hoursJson);
      } catch {
        setError("Opening Hours JSON is invalid.");
        setSaving(false);
        return;
      }
    } else {
      parsedHours = null;
    }

    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, openingHours: parsedHours }),
    });
    const data = await res.json();
    if (res.ok) {
      setForm(data.settings);
      setMessage("Restaurant settings updated and logged.");
    } else {
      setError(data.error ?? "Failed to save settings.");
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
      {error && (
        <div role="alert" className="rounded-xl border border-[#C72026]/50 bg-[#C72026]/15 p-3 text-xs text-[#FFF7EC]">
          {error}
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
        <div>
          <label className="mb-1 block text-xs text-[#FFF7EC]/75">Verified Street Address</label>
          <input
            value={form.verifiedAddress ?? ""}
            onChange={(e) => setForm({ ...form, verifiedAddress: e.target.value || null })}
            placeholder="Leave blank until owner verifies"
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#FFF7EC]/75">City</label>
          <input
            value={form.city ?? ""}
            onChange={(e) => setForm({ ...form, city: e.target.value || null })}
            placeholder="e.g. Lahore / Islamabad / Karachi"
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#FFF7EC]/75">Map Latitude (Optional)</label>
          <input
            type="number"
            step="any"
            value={form.mapLatitude ?? ""}
            onChange={(e) =>
              setForm({ ...form, mapLatitude: e.target.value ? Number(e.target.value) : null })
            }
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#FFF7EC]/75">Map Longitude (Optional)</label>
          <input
            type="number"
            step="any"
            value={form.mapLongitude ?? ""}
            onChange={(e) =>
              setForm({ ...form, mapLongitude: e.target.value ? Number(e.target.value) : null })
            }
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 rounded-2xl border border-white/10 bg-[#181615] p-6 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs text-[#FFF7EC]/75">Total Table Seat Capacity</label>
          <input
            type="number"
            min={1}
            value={form.tableCapacityTotal ?? ""}
            onChange={(e) =>
              setForm({
                ...form,
                tableCapacityTotal: e.target.value ? Number(e.target.value) : null,
              })
            }
            placeholder="Leave blank for enquiry mode"
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#FFF7EC]/75">Max Online Party Size</label>
          <input
            type="number"
            min={1}
            value={form.maxPartySize}
            onChange={(e) => setForm({ ...form, maxPartySize: Number(e.target.value) })}
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#FFF7EC]/75">Delivery Radius (km)</label>
          <input
            type="number"
            step="0.5"
            min={0}
            value={form.deliveryRadiusKm ?? ""}
            onChange={(e) =>
              setForm({
                ...form,
                deliveryRadiusKm: e.target.value ? Number(e.target.value) : null,
              })
            }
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
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.mapVerified}
            onChange={(e) => setForm({ ...form, mapVerified: e.target.checked })}
          />
          Display Verified Map Pin on Contact Page
        </label>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#181615] p-6">
        <label className="mb-2 block text-xs text-[#FFF7EC]/75">
          Verified Opening Hours JSON (Array of {`{ day, open, close, closed }`})
        </label>
        <textarea
          rows={4}
          value={hoursJson}
          onChange={(e) => setHoursJson(e.target.value)}
          placeholder='[{"day":"Friday","open":"12:00","close":"23:30","closed":false}]'
          className="w-full rounded-xl border border-white/15 bg-[#101010] p-3 font-mono text-xs text-[#FFF7EC]"
        />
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
