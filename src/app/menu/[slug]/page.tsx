import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, ShieldAlert, UtensilsCrossed } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPKR } from "@/lib/format";
import type { ModifierGroup } from "@/lib/order-pricing";
import { MenuItemDetailClient } from "@/components/MenuItemDetailClient";

export const dynamic = "force-dynamic";

export default async function MenuItemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const item = await prisma.menuItem.findFirst({
    where: { slug, published: true },
    include: { category: true },
  });

  if (!item) {
    notFound();
  }

  const modifiers = Array.isArray(item.modifiers)
    ? (item.modifiers as unknown as ModifierGroup[])
    : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <Link
        href="/menu"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#E7AD4E] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Menu</span>
      </Link>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Image Container */}
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-white/10 bg-[#181615]">
          {item.imageUrl ? (
            <Image
              src={item.imageUrl}
              alt={item.title}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center"
              priority
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center">
              <UtensilsCrossed className="h-12 w-12 text-[#E7AD4E]/60" />
              <p className="text-sm font-medium text-[#FFF7EC]/60">
                Dish photography pending owner upload
              </p>
            </div>
          )}

          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-[#101010]/85 px-3 py-1 text-xs font-semibold text-[#FFF7EC]">
              {item.category.name}
            </span>
            {item.isSample && (
              <span className="rounded-full border border-[#F47A20]/75 bg-[#101010]/88 px-3 py-1 text-xs font-bold text-[#F47A20] uppercase">
                SAMPLE ENTRY
              </span>
            )}
          </div>
        </div>

        {/* Details & Customizer */}
        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="font-display text-4xl font-bold text-[#FFF7EC] sm:text-5xl">
                  {item.title}
                </h1>
                {item.titleUrdu && (
                  <p className="font-urdu mt-1 text-lg text-[#E7AD4E]" lang="ur" dir="rtl">
                    {item.titleUrdu}
                  </p>
                )}
              </div>
              <p className="rounded-xl bg-[#C72026]/20 px-3.5 py-2 text-lg font-bold text-[#E7AD4E]">
                {formatPKR(item.pricePKR)}
              </p>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#FFF7EC]/80 sm:text-base">
              {item.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-4 border-y border-white/10 py-4 text-xs text-[#FFF7EC]/75 sm:text-sm">
            <span>
              <strong className="text-[#FFF7EC]">Portion:</strong> {item.portion}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[#F47A20]" />
              Estimated Prep: ~{item.prepMinutes} mins
            </span>
          </div>

          {item.allergensVerified && item.allergens.length > 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#181615] p-3.5 text-xs text-[#FFF7EC]/80">
              <strong className="text-[#E7AD4E]">Verified Allergen Notes:</strong>{" "}
              {item.allergens.join(", ")}
            </div>
          ) : (
            <div className="rounded-xl border border-white/10 bg-[#181615] p-3.5 text-xs text-[#FFF7EC]/65">
              Allergen matrix awaits kitchen confirmation. Please note any allergies at checkout
              or confirm with us via WhatsApp before ordering.
            </div>
          )}

          {item.isSample && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#F47A20]/35 bg-[#F47A20]/10 p-3.5 text-xs text-[#FFF7EC]/85">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F47A20]" />
              <span>
                This is a <strong className="text-[#F47A20]">SAMPLE</strong> menu entry with an
                indicative PKR price pending final confirmation by the Alzaika Sajji Point owner.
              </span>
            </div>
          )}

          <MenuItemDetailClient
            item={{
              id: item.id,
              slug: item.slug,
              title: item.title,
              portion: item.portion,
              pricePKR: item.pricePKR,
              imageUrl: item.imageUrl,
              isAvailable: item.isAvailable,
              isSample: item.isSample,
              modifiers,
            }}
          />
        </div>
      </div>
    </div>
  );
}
