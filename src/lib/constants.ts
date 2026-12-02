export const BRAND = {
  name: "ALZAIKA SAJJI POINT",
  shortName: "Alzaika",
  tagline: "The Real Taste of Sajji",
  urduTagline: "سجی کا اصل ذائقہ",
  creatorCreditName: "DigiFormation",
  creatorCreditUrl: "https://www.digiformation.co.uk",
  timezone: "Asia/Karachi",
  currency: "PKR",
  defaultWhatsappNumber:
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "923215099156",
  defaultWhatsappDisplay:
    process.env.NEXT_PUBLIC_WHATSAPP_DISPLAY ?? "+92 321 5099156",
  whatsappPrefill:
    "Assalam-o-Alaikum, I am contacting Alzaika Sajji Point through the website.",
} as const;

export const COLORS = {
  charcoal: "#101010",
  red: "#C72026",
  ember: "#F47A20",
  gold: "#E7AD4E",
  ivory: "#FFF7EC",
  grey: "#737373",
} as const;

export const SCENE_CONFIGS = [
  {
    id: "scene-1",
    frameCount: 72,
    framePathPattern: "/assets/frames/scene-1/frame-{index}.webp",
    posterWebp: "/assets/posters/scene-1-exterior.webp",
    posterJpg: "/assets/posters/scene-1-exterior.jpg",
    videoMp4: "/assets/video/scene-1.mp4",
    title: "The Real Taste of Sajji",
    alt: "Evening exterior of Alzaika Sajji Point with warm lights, signage, and open dining entrance",
  },
  {
    id: "scene-2",
    frameCount: 72,
    framePathPattern: "/assets/frames/scene-2/frame-{index}.webp",
    posterWebp: "/assets/posters/scene-2-chef-sajji.webp",
    posterJpg: "/assets/posters/scene-2-chef-sajji.jpg",
    videoMp4: "/assets/video/scene-2.mp4",
    title: "Hung Over Live Charcoal",
    alt: "Whole marinated chicken Sajji hanging on steel hooks over glowing charcoal as chef bastes",
  },
  {
    id: "scene-3",
    frameCount: 72,
    framePathPattern: "/assets/frames/scene-3/frame-{index}.webp",
    posterWebp: "/assets/posters/scene-3-dining-feast.webp",
    posterJpg: "/assets/posters/scene-3-dining-feast.jpg",
    videoMp4: "/assets/video/scene-3.mp4",
    title: "Shared Around One Table",
    alt: "Diners enjoying two complete whole chicken Sajjis with golden rice, naan, chutney, and raita",
  },
] as const;

export function buildWhatsAppHref(numberDigits: string, customMessage?: string): string {
  const clean = numberDigits.replace(/\D/g, "") || BRAND.defaultWhatsappNumber;
  const text = encodeURIComponent(customMessage ?? BRAND.whatsappPrefill);
  return `https://wa.me/${clean}?text=${text}`;
}
