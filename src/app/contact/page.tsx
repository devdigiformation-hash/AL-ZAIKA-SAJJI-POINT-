import type { Metadata } from "next";
import { MapPin, MessageCircle, Phone, ShieldAlert } from "lucide-react";
import { getRestaurantSettings } from "@/lib/settings";
import { buildWhatsAppHref } from "@/lib/constants";
import { ContactFormClient } from "@/components/ContactFormClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact ALZAIKA SAJJI POINT via verified WhatsApp routing or online enquiry form.",
};

export default async function ContactPage() {
  const settings = await getRestaurantSettings();
  const waHref = buildWhatsAppHref(settings.whatsappNumber);
  const showMap =
    settings.mapVerified &&
    settings.verifiedAddress &&
    settings.mapLatitude !== null &&
    settings.mapLongitude !== null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <p className="text-xs font-semibold tracking-[0.2em] text-[#E7AD4E] uppercase">
        Get In Touch
      </p>
      <h1 className="font-display mt-2 text-4xl font-bold text-[#FFF7EC] sm:text-5xl">
        Contact {settings.restaurantName}
      </h1>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          {/* WhatsApp Routing Card */}
          <div className="rounded-2xl border border-white/10 bg-[#181615] p-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#E7AD4E] uppercase">
              <MessageCircle className="h-4 w-4 text-[#25D366]" />
              <span>
                {settings.isContactVerified
                  ? "Verified Restaurant WhatsApp"
                  : settings.routingProviderLabel}
              </span>
            </div>
            <p className="mt-2 text-xl font-bold text-[#FFF7EC]">
              {settings.whatsappDisplay}
            </p>
            {!settings.isContactVerified && (
              <p className="mt-2 text-xs leading-relaxed text-[#FFF7EC]/65">
                Temporary website contact routing is handled by DigiFormation until the
                restaurant owner updates and verifies direct contact numbers in Admin Settings.
              </p>
            )}
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-bold text-[#101010] transition hover:bg-[#20bd5a]"
            >
              Chat on WhatsApp
            </a>
          </div>

          {/* Verified Telephone / Email / Address Card */}
          <div className="space-y-4 rounded-2xl border border-white/10 bg-[#181615] p-6 text-sm">
            {settings.verifiedPhone ? (
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 text-[#E7AD4E]" />
                <div>
                  <p className="text-xs text-[#FFF7EC]/55">Telephone</p>
                  <p className="font-medium text-[#FFF7EC]">{settings.verifiedPhone}</p>
                </div>
              </div>
            ) : null}

            {settings.verifiedAddress ? (
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-[#F47A20]" />
                <div>
                  <p className="text-xs text-[#FFF7EC]/55">Restaurant Address</p>
                  <p className="font-medium text-[#FFF7EC]">
                    {settings.verifiedAddress}
                    {settings.city ? `, ${settings.city}` : ""}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#F47A20]/30 bg-[#F47A20]/10 p-3.5 text-xs text-[#FFF7EC]/80">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F47A20]" />
                <span>
                  Street address, verified email, and opening hours are hidden until the
                  restaurant owner confirms and publishes them in Admin Settings. No fabricated
                  Google Maps pin is shown.
                </span>
              </div>
            )}

            {showMap && (
              <div className="overflow-hidden rounded-xl border border-white/10">
                <iframe
                  title="Restaurant Location Map"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${
                    settings.mapLongitude! - 0.01
                  }%2C${settings.mapLatitude! - 0.01}%2C${
                    settings.mapLongitude! + 0.01
                  }%2C${settings.mapLatitude! + 0.01}&layer=mapnik&marker=${
                    settings.mapLatitude
                  }%2C${settings.mapLongitude}`}
                  className="h-56 w-full border-0"
                  loading="lazy"
                />
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactFormClient />
        </div>
      </div>
    </div>
  );
}
