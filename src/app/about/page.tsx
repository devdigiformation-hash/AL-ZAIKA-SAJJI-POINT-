import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ShieldAlert } from "lucide-react";
import { getContentBlock } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about ALZAIKA SAJJI POINT — approachable charcoal Sajji, BBQ, and Pakistani family dining.",
};

export default async function AboutPage() {
  const block = await getContentBlock("about_story");
  const pillars =
    block &&
    typeof block.metadata === "object" &&
    block.metadata !== null &&
    Array.isArray((block.metadata as { pillars?: unknown }).pillars)
      ? ((block.metadata as {
          pillars: Array<{ title: string; description: string }>;
        }).pillars)
      : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-10">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#E7AD4E] uppercase">
          ALZAIKA SAJJI POINT
        </p>
        <h1 className="font-display mt-2 text-4xl font-bold text-[#FFF7EC] sm:text-5xl">
          {block?.title ?? "About Alzaika Sajji Point"}
        </h1>

        {block?.isEditablePlaceholder && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#F47A20]/40 bg-[#F47A20]/10 px-4 py-2 text-xs font-medium text-[#E7AD4E]">
            <ShieldAlert className="h-4 w-4 text-[#F47A20]" />
            <span>
              EDITABLE COPY — PENDING OWNER APPROVAL (Editable from Admin Content Manager)
            </span>
          </div>
        )}
      </div>

      <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-white/10 bg-[#181615]">
          <Image
            src="/assets/restaurant/exterior-facade.webp"
            alt="Evening exterior of Alzaika Sajji Point"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>

        <div className="space-y-5">
          <p className="whitespace-pre-line text-base leading-relaxed text-[#FFF7EC]/85">
            {block?.body}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/menu"
              className="rounded-xl bg-[#C72026] px-5 py-3 text-sm font-semibold text-[#FFF7EC] transition hover:bg-[#b01b21]"
            >
              Browse Menu
            </Link>
            <Link
              href="/contact"
              className="rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-[#FFF7EC] transition hover:border-[#E7AD4E]/60"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>

      {pillars.length > 0 && (
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {pillars.map((p) => (
            <div
              key={p.title}
              className="rounded-2xl border border-white/10 bg-[#181615] p-6"
            >
              <h2 className="font-display text-2xl font-bold text-[#E7AD4E]">
                {p.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#FFF7EC]/75">
                {p.description}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
