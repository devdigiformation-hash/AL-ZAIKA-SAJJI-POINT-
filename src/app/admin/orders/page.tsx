"use client";

import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { formatKarachiDateTime, formatPKR } from "@/lib/format";

interface AdminOrder {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  orderMode: string;
  pickupTime: string | null;
  deliveryAddress: string | null;
  status: "PENDING" | "ACCEPTED" | "PREPARING" | "READY" | "COMPLETED" | "CANCELLED";
  paymentMethod: string;
  paymentStatus: string;
  totalPKR: number;
  isDemo: boolean;
  createdAt: string;
  items: Array<{ id: string; titleSnapshot: string; quantity: number; lineTotalPKR: number }>;
}

const NEXT_STATUS: Record<AdminOrder["status"], AdminOrder["status"][]> = {
  PENDING: ["ACCEPTED", "CANCELLED"],
  ACCEPTED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY", "CANCELLED"],
  READY: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [filterDemo, setFilterDemo] = useState<"false" | "all">("false");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const fetchOrders = useCallback(async (demoFilter: "false" | "all") => {
    const q = demoFilter === "false" ? "?demo=false" : "";
    const res = await fetch(`/api/orders${q}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Failed to load orders");
    return data.orders as AdminOrder[];
  }, []);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchOrders(filterDemo);
      setOrders(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error loading orders");
    } finally {
      setLoading(false);
    }
  }, [fetchOrders, filterDemo]);

  useEffect(() => {
    let active = true;
    fetchOrders(filterDemo)
      .then((list) => {
        if (!active) return;
        setOrders(list);
        setError(null);
      })
      .catch((e) => {
        if (!active) return;
        setError(e instanceof Error ? e.message : "Error loading orders");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchOrders, filterDemo]);

  const updateOrder = async (
    id: string,
    payload: { status: AdminOrder["status"]; paymentStatus?: string }
  ) => {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Update failed");
      await loadOrders();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-bold text-[#FFF7EC]">Orders Board</h2>
          <p className="text-xs text-[#FFF7EC]/65">
            Live order lifecycle transitions with immutable audit logging.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filterDemo}
            onChange={(e) => setFilterDemo(e.target.value as "false" | "all")}
            aria-label="Filter demo orders"
            className="rounded-xl border border-white/15 bg-[#181615] px-3 py-2 text-xs text-[#FFF7EC]"
          >
            <option value="false">Live Orders Only</option>
            <option value="all">Include Seeded DEMO</option>
          </select>
          <button
            type="button"
            onClick={loadOrders}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#181615] px-3 py-2 text-xs font-semibold text-[#FFF7EC] hover:border-[#E7AD4E]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-[#C72026]/50 bg-[#C72026]/15 p-3 text-xs">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[#FFF7EC]/65">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#181615] p-8 text-center text-sm text-[#FFF7EC]/65">
          No orders matching the selected filter.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-white/10 bg-[#181615] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-2xl font-bold text-[#E7AD4E]">
                      {order.orderCode}
                    </span>
                    <span className="rounded-full bg-[#C72026]/20 px-2.5 py-0.5 text-xs font-bold text-[#E7AD4E]">
                      {order.status}
                    </span>
                    {order.isDemo && (
                      <span className="rounded-full bg-[#F47A20]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#F47A20]">
                        DEMO
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-[#FFF7EC]">
                    {order.customerName} • {order.customerPhone} • {order.orderMode}
                  </p>
                  <p className="text-xs text-[#FFF7EC]/60">
                    {formatKarachiDateTime(order.createdAt)} •{" "}
                    {order.deliveryAddress || order.pickupTime}
                  </p>
                  <p className="mt-2 text-xs text-[#FFF7EC]/80">
                    {order.items
                      .map((i) => `${i.quantity}× ${i.titleSnapshot} (${formatPKR(i.lineTotalPKR)})`)
                      .join(" | ")}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-lg font-bold text-[#E7AD4E]">
                    {formatPKR(order.totalPKR)}
                  </p>
                  <p className="text-xs text-[#FFF7EC]/60">
                    {order.paymentMethod.replaceAll("_", " ")} ({order.paymentStatus})
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                {NEXT_STATUS[order.status].map((next) => (
                  <button
                    key={next}
                    type="button"
                    disabled={busyId === order.id}
                    onClick={() => updateOrder(order.id, { status: next })}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                      next === "CANCELLED"
                        ? "border border-[#C72026]/60 text-[#F47A20] hover:bg-[#C72026]/20"
                        : "bg-[#C72026] text-[#FFF7EC] hover:bg-[#b01b21]"
                    }`}
                  >
                    Mark {next}
                  </button>
                ))}

                {order.paymentStatus === "UNPAID" && order.status !== "CANCELLED" && (
                  <button
                    type="button"
                    disabled={busyId === order.id}
                    onClick={() =>
                      updateOrder(order.id, {
                        status: order.status,
                        paymentStatus: "PAID_AT_COUNTER",
                      })
                    }
                    className="rounded-lg border border-[#E7AD4E]/45 bg-[#E7AD4E]/10 px-3 py-1.5 text-xs font-semibold text-[#E7AD4E] hover:bg-[#E7AD4E]/20"
                  >
                    Mark Paid at Counter
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
