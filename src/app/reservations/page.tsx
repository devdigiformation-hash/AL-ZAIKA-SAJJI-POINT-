import type { Metadata } from "next";
import Image from "next/image";
import { getSessionUser } from "@/lib/auth";
import { getRestaurantSettings } from "@/lib/settings";
import { ReservationFormClient } from "@/components/ReservationFormClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reservations",
  description:
    "Request or reserve a table for family and group dining at ALZAIKA SAJJI POINT.",
};

export default async function ReservationsPage() {
  const [settings, session] = await Promise.all([
    getRestaurantSettings(),
    getSessionUser(),
  ]);

  const supportsLiveSlots = Boolean(
    settings.hoursVerified &&
      settings.tableCapacityTotal !== null &&
      settings.tableCapacityTotal > 0
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-5">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#E7AD4E] uppercase">
            Dine-In Hospitality
          </p>
          <h1 className="font-display text-4xl font-bold text-[#FFF7EC] sm:text-5xl">
            Reserve Your Table
          </h1>
          <p className="text-sm leading-relaxed text-[#FFF7EC]/75 sm:text-base">
            Planning an evening with friends or a family dinner around twin whole Sajjis? Submit
            your preferred date, time, and seating area below.
          </p>

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#181615]">
            <div className="relative aspect-[16/10]">
              <Image
                src="/assets/restaurant/family-dining-feast.webp"
                alt="Four diners gathered at a wooden table inside Alzaika Sajji Point"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
            <p className="p-4 text-xs text-[#FFF7EC]/70">
              Warm wooden tables, brick-and-wood ambiance, and full platter service.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ReservationFormClient
            supportsLiveSlots={supportsLiveSlots}
            maxPartySize={settings.maxPartySize}
            defaultUser={session ? { name: session.name, email: session.email } : null}
          />
        </div>
      </div>
    </div>
  );
}
