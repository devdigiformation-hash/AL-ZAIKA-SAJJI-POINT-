import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Flame } from "lucide-react";
import { getContentBlock } from "@/lib/settings";
import { SCENE_CONFIGS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Sajji",
  description:
    "Discover how ALZAIKA SAJJI POINT prepares whole marinated chicken Sajji hung vertically over live glowing charcoal embers.",
};

export default async function OurSajjiPage() {
  const block = await getContentBlock("our_sajji_story");
  const steps =
    block &&
    typeof block.metadata === "object" &&
    block.metadata !== null &&
    Array.isArray((block.metadata as { steps?: unknown }).steps)
      ? ((block.metadata as { steps: Array<{ step: string; title: string; detail: string }> })
          .steps)
      : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-10 max-w-3xl">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#F47A20]/40 bg-[#F47A20]/10 px-3 py-1 text-xs font-semibold text-[#E7AD4E] uppercase">
          <Flame className="h-3.5 w-3.5 text-[#F47A20]" />
          <span>Charcoal Craft</span>
        </div>
        <h1 className="font-display text-4xl font-bold text-[#FFF7EC] sm:text-5xl">
          {block?.title ?? "Our Sajji Craft"}
        </h1>
        {block?.isEditablePlaceholder && (
          <p className="mt-3 inline-block rounded-lg border border-white/15 bg-white/5 px-3 py-1 text-xs text-[#FFF7EC]/70">
            Editable copy — pending final owner approval in Admin Content Manager.
          </p>
        )}
      </div>

      {/* Hero Craft Media */}
      <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#181615] shadow-2xl">
          <video
            src={SCENE_CONFIGS[1].videoMp4}
            poster={SCENE_CONFIGS[1].posterWebp}
            controls
            muted
            loop
            playsInline
            className="aspect-video w-full bg-black object-cover"
          />
          <p className="border-t border-white/10 px-4 py-3 text-xs text-[#FFF7EC]/65">
            Live charcoal Sajji hanging rack and herb-butter basting in our kitchen.
          </p>
        </div>

        <div className="space-y-5">
          <p className="whitespace-pre-line text-base leading-relaxed text-[#FFF7EC]/85">
            {block?.body ??
              "Whole marinated chickens hung on steel hooks above glowing charcoal embers for balanced slow roasting."}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/menu?category=whole-chicken-sajji"
              className="inline-flex items-center gap-2 rounded-xl bg-[#C72026] px-5 py-3 text-sm font-semibold text-[#FFF7EC] transition hover:bg-[#b01b21]"
            >
              <span>Order Whole Sajji</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/reservations"
              className="inline-flex items-center gap-2 rounded-xl border border-[#E7AD4E]/45 px-5 py-3 text-sm font-semibold text-[#E7AD4E] transition hover:bg-[#E7AD4E] hover:text-[#101010]"
            >
              <span>Book a Table</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 4-Step Charcoal Craft Breakdown */}
      {steps.length > 0 && (
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <div
              key={s.step}
              className="rounded-2xl border border-white/10 bg-[#181615] p-6"
            >
              <span className="font-display text-3xl font-extrabold text-[#F47A20]">
                {s.step}
              </span>
              <h2 className="font-display mt-2 text-xl font-bold text-[#FFF7EC]">
                {s.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#FFF7EC]/75">{s.detail}</p>
            </div>
          ))}
        </div>
      )}

      {/* Authentic Culinary Photography */}
      <div className="mt-16 grid gap-6 md:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#181615]">
          <div className="relative aspect-[16/9]">
            <Image
              src="/assets/restaurant/hanging-sajji-skewers.webp"
              alt="Whole marinated chickens hanging on individual steel hooks over charcoal"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <p className="p-4 text-sm text-[#FFF7EC]/80">
            Vertical steel hooks keep heat circulating 360° around every whole Sajji.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#181615]">
          <div className="relative aspect-[16/9]">
            <Image
              src="/assets/restaurant/twin-sajji-platters.webp"
              alt="Two whole chicken Sajjis served on stainless platters with rice and sides"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <p className="p-4 text-sm text-[#FFF7EC]/80">
            Brought straight from charcoal pit to platter with lemon, onion rings, rice, and naan.
          </p>
        </div>
      </div>
    </div>
  );
}
