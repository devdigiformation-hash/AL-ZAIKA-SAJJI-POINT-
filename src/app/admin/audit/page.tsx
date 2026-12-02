"use client";

import React, { useEffect, useState } from "react";
import { formatKarachiDateTime } from "@/lib/format";

interface AuditRow {
  id: string;
  actorEmail: string | null;
  actorRole: string | null;
  action: string;
  entityType: string;
  entityId: string;
  details: Record<string, unknown>;
  createdAt: string;
}

export default function AdminAuditPage() {
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/audit")
      .then((r) => r.json())
      .then((d) => setLogs(d.logs ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-bold text-[#FFF7EC]">Audit Log</h2>
        <p className="text-xs text-[#FFF7EC]/65">
          Immutable log of menu edits, order status changes, reservations, settings, and staff
          updates.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-[#FFF7EC]/65">Loading audit trail...</p>
      ) : (
        <div className="space-y-2">
          {logs.map((l) => (
            <div
              key={l.id}
              className="rounded-xl border border-white/10 bg-[#181615] p-3.5 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[#E7AD4E]">{l.action}</span>
                <span className="text-[#FFF7EC]/55">{formatKarachiDateTime(l.createdAt)}</span>
              </div>
              <p className="mt-1 text-[#FFF7EC]/80">
                Actor: {l.actorEmail ?? "Guest/System"} ({l.actorRole ?? "PUBLIC"}) •{" "}
                {l.entityType} ({l.entityId})
              </p>
              <pre className="mt-1 overflow-x-auto text-[11px] text-[#FFF7EC]/55">
                {JSON.stringify(l.details)}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
