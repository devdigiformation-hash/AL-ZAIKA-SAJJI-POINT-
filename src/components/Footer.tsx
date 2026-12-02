import Link from "next/link";
import Image from "next/image";
import { BRAND, buildWhatsAppHref } from "@/lib/constants";

interface FooterProps {
  settings: {
    restaurantName: string;
    tagline: string;
    whatsappNumber: string;
    whatsappDisplay: string;
    routingProviderLabel: string;
    isContactVerified: boolean;
    verifiedPhone: string | null;
    verifiedEmail: string | null;
    verifiedAddress: string | null;
    city: string | null;
    hoursVerified: boolean;
  };
}

export function Footer({ settings }: FooterProps) {
  const waHref = buildWhatsAppHref(settings.whatsappNumber);

  return (
    <footer className="border-t border-white/10 bg-[#0b0a09] text-[#FFF7EC]/85">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Summary */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12 overflow-hidden rounded-xl border border-[#E7AD4E]/35 bg-black">
                <Image
                  src="/assets/brand/logo-square-512.webp"
                  alt="Alzaika Sajji Point crest"
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="font-display text-lg font-bold text-[#FFF7EC]">
                  {settings.restaurantName}
                </p>
                <p className="text-xs text-[#E7AD4E]">{settings.tagline}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#FFF7EC]/70">
              Charcoal-roasted whole chicken Sajji, live-coal BBQ, and authentic Pakistani
              cuisine prepared for generous family and friends gatherings.
            </p>
            <p className="font-urdu text-sm text-[#E7AD4E]" lang="ur" dir="rtl">
              {BRAND.urduTagline}
            </p>
          </div>

          {/* Navigation Links */}
          <div>
            <h2 className="mb-4 text-xs font-semibold tracking-wider text-[#E7AD4E] uppercase">
              Dining & Ordering
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/menu" className="hover:text-[#E7AD4E]">
                  Explore Menu
                </Link>
              </li>
              <li>
                <Link href="/our-sajji" className="hover:text-[#E7AD4E]">
                  Our Sajji Craft
                </Link>
              </li>
              <li>
                <Link href="/order" className="hover:text-[#E7AD4E]">
                  Order Pickup / Request
                </Link>
              </li>
              <li>
                <Link href="/reservations" className="hover:text-[#E7AD4E]">
                  Table Reservations
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-[#E7AD4E]">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-[#E7AD4E]">
                  Photo Gallery
                </Link>
              </li>
            </ul>
          </div>

          {/* Restaurant Details (Honest Verification Status) */}
          <div>
            <h2 className="mb-4 text-xs font-semibold tracking-wider text-[#E7AD4E] uppercase">
              Restaurant Contact
            </h2>
            <div className="space-y-2.5 text-sm text-[#FFF7EC]/75">
              {settings.verifiedAddress ? (
                <p>
                  <span className="block text-xs text-[#FFF7EC]/50">Address</span>
                  {settings.verifiedAddress}
                  {settings.city ? `, ${settings.city}` : ""}
                </p>
              ) : (
                <p className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-[#FFF7EC]/70">
                  Address & dining hours will be published once verified by the restaurant owner.
                </p>
              )}

              {settings.verifiedPhone && (
                <p>
                  <span className="block text-xs text-[#FFF7EC]/50">Restaurant Telephone</span>
                  {settings.verifiedPhone}
                </p>
              )}

              <div>
                <span className="block text-xs text-[#FFF7EC]/50">
                  {settings.isContactVerified
                    ? "Verified WhatsApp"
                    : settings.routingProviderLabel}
                </span>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#E7AD4E] hover:underline"
                >
                  {settings.whatsappDisplay} (WhatsApp)
                </a>
              </div>
            </div>
          </div>

          {/* Information & Policies */}
          <div>
            <h2 className="mb-4 text-xs font-semibold tracking-wider text-[#E7AD4E] uppercase">
              Policies & Support
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="hover:text-[#E7AD4E]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#E7AD4E]">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#E7AD4E]">
                  Contact & Enquiries
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#E7AD4E]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#E7AD4E]">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-[#E7AD4E]">
                  Refund & Cancellation
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar + Mandatory Creator Credit */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 pb-10 text-xs text-[#FFF7EC]/60 sm:flex-row sm:items-center sm:pr-20 sm:pb-0">
          <p>
            © {new Date().getFullYear()} {settings.restaurantName}. All rights reserved. Prices in
            PKR.
          </p>
          <p className="text-sm text-[#FFF7EC]/80">
            Made by{" "}
            <a
              href={BRAND.creatorCreditUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#E7AD4E] underline decoration-[#E7AD4E]/40 underline-offset-4 transition hover:text-[#F47A20]"
            >
              {BRAND.creatorCreditName}
            </a>{" "}
            <span className="text-xs text-[#FFF7EC]/50">(Website Creator & Technical Routing)</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
