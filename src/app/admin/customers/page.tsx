"use client";

import React, { useEffect, useState } from "react";
import { formatKarachiDateTime } from "@/lib/format";

interface CustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  createdAt: string;
  _count: { orders: number; reservations: number };
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [piiMasked, setPiiMasked] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/customers")
      .then((r) => r.json())
      .then((d) => {
        setCustomers(d.customers ?? []);
        setPiiMasked(Boolean(d.piiMasked));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-bold text-[#FFF7EC]">Customer Records</h2>
        <p className="text-xs text-[#FFF7EC]/65">
          {piiMasked
            ? "Staff least-privilege mode: customer email & mobile numbers are masked."
            : "Manager/Owner view with full verified customer contact access."}
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-[#FFF7EC]/65">Loading customers...</p>
      ) : customers.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#181615] p-8 text-center text-sm text-[#FFF7EC]/65">
          No registered guest accounts yet. Guest checkouts appear directly on the Orders Board.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#181615] p-4">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-white/10 text-[#FFF7EC]/60">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Phone</th>
                <th className="py-2 pr-4">Orders</th>
                <th className="py-2 pr-4">Reservations</th>
                <th className="py-2">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="py-2.5 pr-4 font-semibold text-[#FFF7EC]">{c.name}</td>
                  <td className="py-2.5 pr-4">{c.email}</td>
                  <td className="py-2.5 pr-4">{c.phone ?? "—"}</td>
                  <td className="py-2.5 pr-4">{c._count.orders}</td>
                  <td className="py-2.5 pr-4">{c._count.reservations}</td>
                  <td className="py-2.5 text-[#FFF7EC]/60">{formatKarachiDateTime(c.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
