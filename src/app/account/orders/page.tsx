import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { signOrderAccessToken } from "@/lib/order-access";
import { formatKarachiDateTime, formatPKR } from "@/lib/format";
import { SignOutButton } from "@/components/SignOutButton";

export const dynamic = "force-dynamic";

export default async function AccountOrdersPage() {
  const session = await getSessionUser();
  if (!session) redirect("/account/login?next=/account/orders");

  const orders = await prisma.order.findMany({
    where: { userId: session.sub },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="text-xs font-semibold text-[#E7AD4E] uppercase">
            Welcome, {session.name}
          </p>
          <h1 className="font-display mt-1 text-4xl font-bold text-[#FFF7EC]">
            My Orders
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/account/reservations"
            className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-[#FFF7EC] hover:border-[#E7AD4E]"
          >
            My Reservations
          </Link>
          <SignOutButton />
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#181615] p-10 text-center">
          <p className="font-display text-2xl font-bold text-[#FFF7EC]">
            No orders placed under this account yet
          </p>
          <Link
            href="/menu"
            className="mt-5 inline-flex rounded-xl bg-[#C72026] px-5 py-2.5 text-sm font-semibold text-[#FFF7EC]"
          >
            Explore Menu
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-white/10 bg-[#181615] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Link
                    href={`/order/confirmation/${order.orderCode}?token=${signOrderAccessToken(
                      order.orderCode
                    )}`}
                    className="font-display text-2xl font-bold text-[#E7AD4E] hover:underline"
                  >
                    {order.orderCode}
                  </Link>
                  <p className="text-xs text-[#FFF7EC]/60">
                    {formatKarachiDateTime(order.createdAt)} • {order.orderMode}
                  </p>
                </div>
                <div className="text-right">
                  <span className="rounded-full bg-[#C72026]/20 px-3 py-1 text-xs font-bold text-[#E7AD4E]">
                    {order.status}
                  </span>
                  <p className="mt-1 text-sm font-bold text-[#FFF7EC]">
                    {formatPKR(order.totalPKR)}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs text-[#FFF7EC]/75">
                {order.items.map((i) => `${i.quantity}× ${i.titleSnapshot}`).join(", ")}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
