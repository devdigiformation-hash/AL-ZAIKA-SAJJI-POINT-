import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { SignOutButton } from "@/components/SignOutButton";

export const dynamic = "force-dynamic";

export default async function AccountReservationsPage() {
  const session = await getSessionUser();
  if (!session) redirect("/account/login?next=/account/reservations");

  const reservations = await prisma.reservation.findMany({
    where: { userId: session.sub },
    orderBy: [{ requestedDate: "desc" }, { requestedTime: "asc" }],
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="text-xs font-semibold text-[#E7AD4E] uppercase">
            Welcome, {session.name}
          </p>
          <h1 className="font-display mt-1 text-4xl font-bold text-[#FFF7EC]">
            My Reservations
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/account/orders"
            className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-[#FFF7EC] hover:border-[#E7AD4E]"
          >
            My Orders
          </Link>
          <SignOutButton />
        </div>
      </div>

      {reservations.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#181615] p-10 text-center">
          <p className="font-display text-2xl font-bold text-[#FFF7EC]">
            No reservation requests yet
          </p>
          <Link
            href="/reservations"
            className="mt-5 inline-flex rounded-xl bg-[#C72026] px-5 py-2.5 text-sm font-semibold text-[#FFF7EC]"
          >
            Request a Table
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {reservations.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#181615] p-5"
            >
              <div>
                <p className="font-display text-2xl font-bold text-[#E7AD4E]">
                  {r.reservationCode}
                </p>
                <p className="text-sm text-[#FFF7EC]">
                  {r.requestedDate} at {r.requestedTime} • Party of {r.partySize}
                </p>
                <p className="text-xs text-[#FFF7EC]/60">
                  {r.seatingPreference} • {r.mode.replace("_", " ")}
                </p>
              </div>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#E7AD4E]">
                {r.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
