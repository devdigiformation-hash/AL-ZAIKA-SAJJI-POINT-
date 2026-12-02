"use client";

import React, { useCallback, useEffect, useState } from "react";
import { UserPlus } from "lucide-react";

interface StaffRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "STAFF" | "MANAGER" | "OWNER";
  isActive: boolean;
}

export default function AdminStaffPage() {
  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "+923215099156",
    password: "",
    role: "STAFF",
  });

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/staff");
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Owner access required.");
      return;
    }
    setStaff(data.staff ?? []);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/staff")
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok) {
          setError(data.error ?? "Owner access required.");
          return;
        }
        setStaff(data.staff ?? []);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/admin/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Unable to create staff account.");
      return;
    }
    setForm({ name: "", email: "", phone: "+923215099156", password: "", role: "STAFF" });
    await load();
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-3xl font-bold text-[#FFF7EC]">
          Staff &amp; Role Access (Owner Only)
        </h2>
        <p className="text-xs text-[#FFF7EC]/65">
          Least-privilege accounts for kitchen counter staff, floor managers, and owners.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-[#C72026]/50 bg-[#C72026]/15 p-3 text-xs">
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-2xl border border-white/10 bg-[#181615] p-6 sm:grid-cols-2"
      >
        <input
          required
          placeholder="Staff Name"
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          className="rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-xs"
        />
        <input
          type="email"
          required
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          className="rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-xs"
        />
        <input
          required
          placeholder="+923..."
          value={form.phone}
          onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
          className="rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-xs"
        />
        <input
          type="password"
          minLength={8}
          required
          placeholder="Temporary Password (min 8)"
          value={form.password}
          onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
          className="rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-xs"
        />
        <select
          value={form.role}
          onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
          className="rounded-xl border border-white/15 bg-[#101010] px-3 py-2 text-xs"
        >
          <option value="STAFF">STAFF (Orders &amp; Reservations)</option>
          <option value="MANAGER">MANAGER (Menu, Reports &amp; Settings)</option>
          <option value="OWNER">OWNER (Full Access)</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C72026] px-4 py-2 text-xs font-semibold text-[#FFF7EC]"
        >
          <UserPlus className="h-3.5 w-3.5" />
          Add Staff Account
        </button>
      </form>

      <div className="space-y-3">
        {staff.map((s) => (
          <div
            key={s.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#181615] p-4 text-xs"
          >
            <div>
              <p className="font-semibold text-[#FFF7EC]">
                {s.name} ({s.email})
              </p>
              <p className="text-[#E7AD4E]">
                Role: {s.role} • {s.isActive ? "Active" : "Suspended"}
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await fetch("/api/admin/staff", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ id: s.id, isActive: !s.isActive }),
                });
                await load();
              }}
              className="rounded-lg border border-white/15 bg-[#101010] px-3 py-1.5"
            >
              {s.isActive ? "Deactivate" : "Activate"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
