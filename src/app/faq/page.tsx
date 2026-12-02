import type { Metadata } from "next";
import Link from "next/link";
import { getContentBlock } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Frequently asked questions about ordering, table reservations, allergens, and takeaway at ALZAIKA SAJJI POINT.",
};

export default async function FaqPage() {
  const block = await getContentBlock("faq_items");
  const items =
    block &&
    typeof block.metadata === "object" &&
    block.metadata !== null &&
    Array.isArray((block.metadata as { items?: unknown }).items)
      ? ((block.metadata as { items: Array<{ question: string; answer: string }> }).items)
      : [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <p className="text-xs font-semibold tracking-[0.2em] text-[#E7AD4E] uppercase">
        Guest Information
      </p>
      <h1 className="font-display mt-2 text-4xl font-bold text-[#FFF7EC] sm:text-5xl">
        {block?.title ?? "Frequently Asked Questions"}
      </h1>

      <div className="mt-8 space-y-4">
        {items.map((entry) => (
          <details
            key={entry.question}
            open
            className="rounded-2xl border border-white/10 bg-[#181615] p-6"
          >
            <summary className="cursor-pointer font-display text-xl font-bold text-[#FFF7EC]">
              {entry.question}
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-[#FFF7EC]/80">
              {entry.answer}
            </p>
          </details>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-white/10 bg-[#141210] p-6">
        <p className="text-sm text-[#FFF7EC]/80">
          Have another question about group dining or spice preparation?{" "}
          <Link href="/contact" className="font-semibold text-[#E7AD4E] hover:underline">
            Send us an enquiry
          </Link>{" "}
          or chat on WhatsApp using the bottom-right button.
        </p>
      </div>
    </div>
  );
}
