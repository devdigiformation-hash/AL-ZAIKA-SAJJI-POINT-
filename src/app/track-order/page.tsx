import type { Metadata } from "next";
import { TrackOrderClient } from "@/components/TrackOrderClient";

export const metadata: Metadata = {
  title: "Track Order",
  description:
    "Check live kitchen preparation status for your ALZAIKA SAJJI POINT order using your order reference code and phone suffix.",
};

export default function TrackOrderPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <p className="text-xs font-semibold tracking-[0.2em] text-[#E7AD4E] uppercase">
        Order Status Lookup
      </p>
      <h1 className="font-display mt-2 text-4xl font-bold text-[#FFF7EC] sm:text-5xl">
        Track Your Order
      </h1>
      <p className="mt-3 mb-8 text-sm text-[#FFF7EC]/75 sm:text-base">
        Enter your order reference code and the last 4 digits of the mobile number used at
        checkout.
      </p>
      <TrackOrderClient />
    </div>
  );
}
