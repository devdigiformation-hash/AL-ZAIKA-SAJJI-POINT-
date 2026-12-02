import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatKarachiDateTime, formatPKR } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [
    liveOrders,
    demoOrdersCount,
    pendingReservations,
    newEnquiries,
    publishedMenuCount,
    sampleMenuCount,
    settings,
  ] = await Promise.all([
    prisma.order.findMany({
      where: { isDemo: false },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.order.count({ where: { isDemo: true } }),
    prisma.reservation.count({ where: { isDemo: false, status: "PENDING" } }),
    prisma.enquiry.count({ where: { status: "NEW" } }),
    prisma.menuItem.count({ where: { published: true } }),
    prisma.menuItem.count({ where: { isSample: true } }),
    prisma.restaurantSettings.findUnique({ where: { id: "default" } }),
  ]);

  const nonCancelledLive = liveOrders.filter((o) => o.status !== "CANCELLED");
  const liveRevenuePKR = nonCancelledLive.reduce((s, o) => s + o.totalPKR, 0);
  const pendingLiveOrders = liveOrders.filter((o) =>
    ["PENDING", "ACCEPTED", "PREPARING", "READY"].includes(o.status)
  ).length;

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#181615] p-5">
          <p className="text-xs text-[#FFF7EC]/60 uppercase">Live Revenue (Non-Demo)</p>
          <p className="font-display mt-2 text-3xl font-bold text-[#E7AD4E]">
            {formatPKR(liveRevenuePKR)}
          </p>
          <p className="mt-1 text-xs text-[#FFF7EC]/55">
            Across {nonCancelledLive.length} live order(s)
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#181615] p-5">
          <p className="text-xs text-[#FFF7EC]/60 uppercase">Active Kitchen Orders</p>
          <p className="font-display mt-2 text-3xl font-bold text-[#F47A20]">
            {pendingLiveOrders}
          </p>
          <Link href="/admin/orders" className="mt-1 inline-block text-xs text-[#E7AD4E] hover:underline">
            Open Orders Board →
          </Link>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#181615] p-5">
          <p className="text-xs text-[#FFF7EC]/60 uppercase">Pending Reservations</p>
          <p className="font-display mt-2 text-3xl font-bold text-[#FFF7EC]">
            {pendingReservations}
          </p>
          <Link href="/admin/reservations" className="mt-1 inline-block text-xs text-[#E7AD4E] hover:underline">
            Manage Tables →
          </Link>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#181615] p-5">
          <p className="text-xs text-[#FFF7EC]/60 uppercase">New Enquiries</p>
          <p className="font-display mt-2 text-3xl font-bold text-[#FFF7EC]">
            {newEnquiries}
          </p>
          <Link href="/admin/content" className="mt-1 inline-block text-xs text-[#E7AD4E] hover:underline">
            Review Inbox →
          </Link>
        </div>
      </div>

      {/* Onboarding Checklist / Honesty Safeguards */}
      <div className="rounded-2xl border border-[#F47A20]/35 bg-[#181615] p-6">
        <h2 className="font-display text-2xl font-bold text-[#FFF7EC]">
          Owner Go-Live Checklist
        </h2>
        <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-[#101010] p-3.5">
            <p className="font-semibold text-[#E7AD4E]">
              Contact &amp; Address: {settings?.isContactVerified ? "Verified" : "Pending Owner Verification"}
            </p>
            <p className="mt-1 text-xs text-[#FFF7EC]/65">
              Update verified restaurant phone, email, address &amp; map pin in Settings.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#101010] p-3.5">
            <p className="font-semibold text-[#E7AD4E]">
              Menu Catalog: {publishedMenuCount} Published ({sampleMenuCount} Sample)
            </p>
            <p className="mt-1 text-xs text-[#FFF7EC]/65">
              Uncheck SAMPLE flags once owner confirms exact dish PKR prices.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#101010] p-3.5">
            <p className="font-semibold text-[#E7AD4E]">
              Hours &amp; Table Capacity: {settings?.hoursVerified ? "Live Slot Mode" : "Enquiry Mode"}
            </p>
            <p className="mt-1 text-xs text-[#FFF7EC]/65">
              Configure opening hours and seat capacity to unlock automated slot confirmation.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#101010] p-3.5">
            <p className="font-semibold text-[#E7AD4E]">
              Demo Separation Active
            </p>
            <p className="mt-1 text-xs text-[#FFF7EC]/65">
              {demoOrdersCount} DEMO order(s) excluded from live KPIs &amp; default reports.
            </p>
          </div>
        </div>
      </div>

      {/* Recent Live Orders */}
      <div className="rounded-2xl border border-white/10 bg-[#181615] p-6">
        <h2 className="font-display text-2xl font-bold text-[#FFF7EC]">
          Recent Live Orders
        </h2>
        {liveOrders.length === 0 ? (
          <p className="mt-3 text-sm text-[#FFF7EC]/65">
            No live customer orders have been placed yet. Seeded DEMO records are separated in the
            Orders Board.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/10 text-[#FFF7EC]/60">
                  <th className="py-2 pr-4">Code</th>
                  <th className="py-2 pr-4">Customer</th>
                  <th className="py-2 pr-4">Mode</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Total</th>
                  <th className="py-2">Placed (PKT)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {liveOrders.slice(0, 8).map((o) => (
                  <tr key={o.id}>
                    <td className="py-2.5 pr-4 font-semibold text-[#E7AD4E]">{o.orderCode}</td>
                    <td className="py-2.5 pr-4">{o.customerName}</td>
                    <td className="py-2.5 pr-4">{o.orderMode}</td>
                    <td className="py-2.5 pr-4">{o.status}</td>
                    <td className="py-2.5 pr-4">{formatPKR(o.totalPKR)}</td>
                    <td className="py-2.5 text-[#FFF7EC]/65">
                      {formatKarachiDateTime(o.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
