import Link from "next/link";
import Image from "next/image";
import { Clock, UtensilsCrossed } from "lucide-react";
import { formatPKR } from "@/lib/format";

export interface MenuCardItem {
  id: string;
  slug: string;
  title: string;
  titleUrdu: string | null;
  description: string;
  portion: string;
  pricePKR: number | null;
  prepMinutes: number;
  imageUrl: string | null;
  isAvailable: boolean;
  isSample: boolean;
  category: {
    name: string;
    slug: string;
  };
}

export function MenuCard({ item }: { item: MenuCardItem }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#181615] transition-all hover:border-[#E7AD4E]/45 hover:shadow-xl hover:shadow-black/50">
      <Link href={`/menu/${item.slug}`} className="relative block aspect-square w-full overflow-hidden bg-[#101010]">
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt={item.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#1d1917] to-[#101010] p-6 text-center">
            <UtensilsCrossed className="h-9 w-9 text-[#E7AD4E]/60" />
            <span className="text-xs font-medium tracking-wider text-[#FFF7EC]/55 uppercase">
              Dish Photo Pending Owner Upload
            </span>
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[#101010]/85 px-2.5 py-1 text-[11px] font-semibold text-[#FFF7EC] backdrop-blur-sm">
            {item.category.name}
          </span>
          {item.isSample && (
            <span className="rounded-full border border-[#F47A20]/75 bg-[#101010]/88 px-2.5 py-1 text-[11px] font-bold tracking-wider text-[#F47A20] uppercase backdrop-blur-sm">
              SAMPLE
            </span>
          )}
        </div>

        {!item.isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/65">
            <span className="rounded-full border border-white/25 bg-[#101010] px-4 py-1.5 text-xs font-semibold text-[#FFF7EC] uppercase">
              Currently Unavailable
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link href={`/menu/${item.slug}`} className="hover:text-[#E7AD4E]">
              <h3 className="font-display text-xl font-bold text-[#FFF7EC]">
                {item.title}
              </h3>
            </Link>
            {item.titleUrdu && (
              <p className="font-urdu text-xs text-[#E7AD4E]/85" lang="ur" dir="rtl">
                {item.titleUrdu}
              </p>
            )}
          </div>
          <p className="shrink-0 rounded-lg bg-[#C72026]/15 px-2.5 py-1 text-sm font-bold text-[#E7AD4E]">
            {formatPKR(item.pricePKR)}
          </p>
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#FFF7EC]/70">
          {item.description}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-xs text-[#FFF7EC]/60">
          <span>{item.portion}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-[#F47A20]" />
            ~{item.prepMinutes} min
          </span>
        </div>

        <Link
          href={`/menu/${item.slug}`}
          className="mt-4 inline-flex w-full items-center justify-center rounded-xl border border-[#E7AD4E]/35 bg-[#E7AD4E]/10 px-4 py-2.5 text-sm font-semibold text-[#E7AD4E] transition hover:bg-[#E7AD4E] hover:text-[#101010]"
        >
          Customize &amp; Order
        </Link>
      </div>
    </article>
  );
}
