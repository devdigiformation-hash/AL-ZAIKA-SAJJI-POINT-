import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth";
import { getRestaurantSettings } from "@/lib/settings";
import { OrderCheckoutClient } from "@/components/OrderCheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order & Cart",
  description:
    "Review your Sajji order cart and place a verified pickup or enquiry request with ALZAIKA SAJJI POINT.",
};

export default async function OrderPage() {
  const [settings, session] = await Promise.all([
    getRestaurantSettings(),
    getSessionUser(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-10">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#E7AD4E] uppercase">
          Checkout • PKR
        </p>
        <h1 className="font-display mt-2 text-4xl font-bold text-[#FFF7EC] sm:text-5xl">
          Your Order &amp; Checkout
        </h1>
      </div>

      <OrderCheckoutClient
        settings={{
          pickupEnabled: settings.pickupEnabled,
          deliveryEnabled: settings.deliveryEnabled,
          deliveryFeePKR: settings.deliveryFeePKR,
          minOrderPKR: settings.minOrderPKR,
          taxPercent: settings.taxPercent,
          promotionsEnabled: settings.promotionsEnabled,
          menuSampleMode: settings.menuSampleMode,
          whatsappNumber: settings.whatsappNumber,
        }}
        defaultUser={session ? { name: session.name, email: session.email } : null}
      />
    </div>
  );
}
