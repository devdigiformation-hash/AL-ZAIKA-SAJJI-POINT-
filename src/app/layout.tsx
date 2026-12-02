import type { Metadata, Viewport } from "next";
import {
  Barlow_Condensed,
  Plus_Jakarta_Sans,
  Noto_Nastaliq_Urdu,
} from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppFloatingButton } from "@/components/WhatsAppFloatingButton";
import { getSessionUser } from "@/lib/auth";
import { getRestaurantSettings } from "@/lib/settings";
import { BRAND } from "@/lib/constants";

const displayFont = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const sansFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const urduFont = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-urdu",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://alzaika-sajji-point.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${BRAND.name} | ${BRAND.tagline}`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "ALZAIKA SAJJI POINT — Traditional charcoal-roasted whole chicken Sajji, live-coal BBQ, and Pakistani cuisine crafted for approachable family and friends dining.",
  openGraph: {
    title: `${BRAND.name} | ${BRAND.tagline}`,
    description:
      "Traditional charcoal-roasted whole chicken Sajji, BBQ, and Pakistani cuisine.",
    type: "website",
    locale: "en_PK",
    images: [
      {
        url: "/assets/brand/og-cover.jpg",
        width: 1200,
        height: 630,
        alt: "ALZAIKA SAJJI POINT exterior and brand crest",
      },
    ],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/assets/brand/favicon-32.png", type: "image/png", sizes: "32x32" },
    ],
    apple: "/assets/brand/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#101010",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let settings = {
    restaurantName: BRAND.name as string,
    tagline: BRAND.tagline as string,
    whatsappNumber: BRAND.defaultWhatsappNumber as string,
    whatsappDisplay: BRAND.defaultWhatsappDisplay as string,
    routingProviderLabel: "DigiFormation Temporary Contact Routing",
    isContactVerified: false,
    verifiedPhone: null as string | null,
    verifiedEmail: null as string | null,
    verifiedAddress: null as string | null,
    city: null as string | null,
    hoursVerified: false,
  };
  let sessionUser: { name: string; role: string } | null = null;

  try {
    const [dbSettings, session] = await Promise.all([
      getRestaurantSettings(),
      getSessionUser(),
    ]);
    settings = dbSettings;
    if (session) {
      sessionUser = { name: session.name, role: session.role };
    }
  } catch {
    // Graceful fallback during static builds before DB initialization
  }

  // Emit Restaurant JSON-LD ONLY when address, hours, and telephone are explicitly verified
  const canEmitJsonLd = Boolean(
    settings.verifiedAddress && settings.hoursVerified && settings.verifiedPhone
  );

  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${sansFont.variable} ${urduFont.variable}`}
    >
      <body className="min-h-screen bg-[#101010] text-[#FFF7EC] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-[#E7AD4E] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#101010]"
        >
          Skip to main content
        </a>

        {canEmitJsonLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Restaurant",
                name: settings.restaurantName,
                servesCuisine: ["Pakistani", "Sajji", "BBQ"],
                priceRange: "$$",
                telephone: settings.verifiedPhone,
                address: {
                  "@type": "PostalAddress",
                  streetAddress: settings.verifiedAddress,
                  addressLocality: settings.city ?? undefined,
                  addressCountry: "PK",
                },
                url: siteUrl,
              }),
            }}
          />
        )}

        <CartProvider>
          <Navbar sessionUser={sessionUser} />
          <main id="main-content" className="min-h-[70vh]">
            {children}
          </main>
          <Footer settings={settings} />
          <WhatsAppFloatingButton whatsappNumber={settings.whatsappNumber} />
        </CartProvider>
      </body>
    </html>
  );
}
