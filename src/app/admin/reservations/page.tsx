"use client";

import React, { useCallback, useEffect, useState } from "react";

interface AdminReservation {
  id: string;
  reservationCode: string;
  customerName: string;
  customerPhone: string;
  partySize: number;
  requestedDate: string;
  requestedTime: string;
  seatingPreference: string | null;
  notes: string | null;
  mode: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
  tableLabel: string | null;
  adminNote: string | null;
  isDemo: boolean;
}

export default function AdminReservationsPage() {
  const [items, setItems] = useState<AdminReservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [tableEdits, setTableEdits] = useState<Record<string, string>>({});
  const [noteEdits, setNoteEdits] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const res = await fetch("/api/reservations");
    const data = await res.json();
    if (res.ok) {
      setItems(data.reservations);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/reservations")
      .then((r) => r.json())
      .then((data) => {
        if (active && data.reservations) setItems(data.reservations);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateRes = async (id: string, status: AdminReservation["status"]) => {
    await fetch(`/api/reservations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        tableLabel: tableEdits[id] ?? undefined,
        adminNote: noteEdits[id] ?? undefined,
      }),
    });
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-bold text-[#FFF7EC]">
          Reservations &amp; Table Requests
        </h2>
        <p className="text-xs text-[#FFF7EC]/65">
          Approve enquiries, assign table labels, and record override notes with audit logs.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-[#FFF7EC]/65">Loading reservations...</p>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#181615] p-8 text-center text-sm text-[#FFF7EC]/65">
          No reservations recorded yet.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((r) => (
            <div key={r.id} className="rounded-2xl border border-white/10 bg-[#181615] p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-2xl font-bold text-[#E7AD4E]">
                      {r.reservationCode}
                    </span>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-[#E7AD4E]">
                      {r.status}
                    </span>
                    <span className="rounded-full bg-black/40 px-2.5 py-0.5 text-[11px] text-[#FFF7EC]/70">
                      {r.mode.replace("_", " ")}
                    </span>
                    {r.isDemo && (
                      <span className="rounded-full bg-[#F47A20]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#F47A20]">
                        DEMO
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-[#FFF7EC]">
                    {r.customerName} ({r.customerPhone}) — Party of {r.partySize}
                  </p>
                  <p className="text-xs text-[#FFF7EC]/65">
                    {r.requestedDate} at {r.requestedTime} • {r.seatingPreference}
                  </p>
                  {r.notes && (
                    <p className="mt-1 text-xs text-[#FFF7EC]/80">Guest note: {r.notes}</p>
                  )}
                </div>

                <div className="flex flex-col gap-2 sm:w-64">
                  <input
                    placeholder="Assign Table (e.g. Hall T-4)"
                    value={tableEdits[r.id] ?? r.tableLabel ?? ""}
                    onChange={(e) =>
                      setTableEdits((p) => ({ ...p, [r.id]: e.target.value }))
                    }
                    className="rounded-lg border border-white/15 bg-[#101010] px-3 py-1.5 text-xs text-[#FFF7EC]"
                  />
                  <input
                    placeholder="Admin override / note"
                    value={noteEdits[r.id] ?? r.adminNote ?? ""}
                    onChange={(e) =>
                      setNoteEdits((p) => ({ ...p, [r.id]: e.target.value }))
                    }
                    className="rounded-lg border border-white/15 bg-[#101010] px-3 py-1.5 text-xs text-[#FFF7EC]"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                {(["CONFIRMED", "COMPLETED", "CANCELLED"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateRes(r.id, st)}
                    className="rounded-lg border border-white/15 bg-[#101010] px-3 py-1.5 text-xs font-semibold text-[#FFF7EC] hover:border-[#E7AD4E]"
                  >
                    Set {st}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
