"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download } from "lucide-react";
import { formatPKR } from "@/lib/format";
import type { ReportSummaryPayload } from "@/lib/export";

export default function AdminReportsPage() {
  const [range, setRange] = useState("monthly");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [includeDemo, setIncludeDemo] = useState(false);
  const [report, setReport] = useState<ReportSummaryPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const buildQuery = useCallback(
    (format: string) => {
      const sp = new URLSearchParams({
        range,
        includeDemo: String(includeDemo),
        format,
      });
      if (range === "custom" && fromDate && toDate) {
        sp.set("from", fromDate);
        sp.set("to", toDate);
      }
      return sp.toString();
    },
    [range, fromDate, toDate, includeDemo]
  );

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/reports?${buildQuery("json")}`)
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (active && ok) setReport(data.report);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [buildQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-bold text-[#FFF7EC]">
            Sales &amp; Operations Reports
          </h2>
          <p className="text-xs text-[#FFF7EC]/65">
            Calculated in PKR &amp; Asia/Karachi timezone. Seeded demo data is excluded by
            default.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["csv", "xlsx", "pdf"] as const).map((fmt) => (
            <a
              key={fmt}
              href={`/api/admin/reports?${buildQuery(fmt)}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7AD4E]/45 bg-[#E7AD4E]/10 px-3.5 py-2 text-xs font-semibold text-[#E7AD4E] hover:bg-[#E7AD4E] hover:text-[#101010]"
            >
              <Download className="h-3.5 w-3.5" />
              Export {fmt.toUpperCase()}
            </a>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-[#181615] p-4 text-xs">
        <select
          value={range}
          onChange={(e) => setRange(e.target.value)}
          className="rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-[#FFF7EC]"
        >
          <option value="daily">Daily (Today)</option>
          <option value="weekly">Weekly (7 Days)</option>
          <option value="monthly">Monthly</option>
          <option value="annual">Annual</option>
          <option value="custom">Custom Range</option>
        </select>

        {range === "custom" && (
          <>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="rounded-lg border border-white/15 bg-[#101010] px-3 py-2"
            />
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="rounded-lg border border-white/15 bg-[#101010] px-3 py-2"
            />
          </>
        )}

        <label className="ml-auto inline-flex items-center gap-2 text-[#FFF7EC]/80">
          <input
            type="checkbox"
            checked={includeDemo}
            onChange={(e) => setIncludeDemo(e.target.checked)}
          />
          Include Seeded DEMO Records (Off by default)
        </label>
      </div>

      {loading || !report ? (
        <p className="text-sm text-[#FFF7EC]/65">Generating report...</p>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-[#181615] p-5">
              <p className="text-xs text-[#FFF7EC]/60">Orders</p>
              <p className="font-display mt-1 text-3xl font-bold text-[#FFF7EC]">
                {report.kpis.orderCount}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#181615] p-5">
              <p className="text-xs text-[#FFF7EC]/60">Gross Revenue</p>
              <p className="font-display mt-1 text-3xl font-bold text-[#E7AD4E]">
                {formatPKR(report.kpis.grossRevenuePKR)}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#181615] p-5">
              <p className="text-xs text-[#FFF7EC]/60">Avg Order Value</p>
              <p className="font-display mt-1 text-3xl font-bold text-[#FFF7EC]">
                {formatPKR(report.kpis.averageOrderValuePKR)}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#181615] p-5">
              <p className="text-xs text-[#FFF7EC]/60">Cancellations</p>
              <p className="font-display mt-1 text-3xl font-bold text-[#F47A20]">
                {report.kpis.cancelledCount}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#181615] p-6">
            <h3 className="font-display text-2xl font-bold text-[#FFF7EC]">
              Top Dishes ({report.rangeLabel})
            </h3>
            {report.topDishes.length === 0 ? (
              <p className="mt-3 text-sm text-[#FFF7EC]/65">
                No live dish sales in this time range.
              </p>
            ) : (
              <div className="mt-4 space-y-2 text-sm">
                {report.topDishes.map((d) => (
                  <div
                    key={d.title}
                    className="flex justify-between rounded-xl border border-white/10 bg-[#101010] px-4 py-2.5"
                  >
                    <span>
                      {d.title} (×{d.quantity})
                    </span>
                    <span className="font-bold text-[#E7AD4E]">{formatPKR(d.revenuePKR)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
