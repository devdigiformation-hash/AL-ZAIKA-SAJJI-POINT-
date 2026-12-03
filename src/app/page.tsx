import Link from "next/link";
import { ArrowRight, Flame, ShieldAlert, Utensils, Users, CalendarCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getRestaurantSettings } from "@/lib/settings";
import { BRAND, SCENE_CONFIGS } from "@/lib/constants";
import { CinematicScrollSection } from "@/components/CinematicScrollSection";
import { MenuCard } from "@/components/MenuCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, featuredItems] = await Promise.all([
    getRestaurantSettings(),
    prisma.menuItem.findMany({
      where: { published: true, featured: true },
      include: { category: { select: { name: true, slug: true } } },
      orderBy: { sortOrder: "asc" },
      take: 4,
    }),
  ]);

  const scene1 = SCENE_CONFIGS[0];
  const scene2 = SCENE_CONFIGS[1];
  const scene3 = SCENE_CONFIGS[2];

  return (
    <div className="bg-[#101010] text-[#FFF7EC]">
      {/* SCENE 1 — EXTERIOR / ARRIVAL */}
      <CinematicScrollSection
        sceneId="scene-1"
        frameCount={scene1.frameCount}
        posterWebp={scene1.posterWebp}
        videoMp4={scene1.videoMp4}
        alt={scene1.alt}
        preloadImmediate={true}
        variant="hero"
        urduHeadline={BRAND.urduTagline}
        stages={[
          {
            badge: "ALZAIKA SAJJI POINT • PAKISTAN",
            title: "The Real Taste of Sajji",
            description:
              "Authentic charcoal-roasted whole chicken Sajji, live-coal BBQ, and generous Pakistani dining crafted for warm evenings with family and friends.",
            align: "left",
          },
          {
            badge: "WARM EVENING ARRIVAL",
            title: "Step Inside the Glow",
            description:
              "From open-air patio seating to our welcoming family dining hall, every platter comes hot off glowing hardwood embers.",
            align: "left",
          },
          {
            badge: "HOSPITALITY FIRST",
            title: "Prepared Fresh to Order",
            description:
              "Clean mid-range Pakistani hospitality — zero shortcuts, honest portions, and unmistakable smoke aroma.",
            align: "left",
          },
        ]}
        actions={
          <>
            <Link
              href="/menu"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C72026]/90 px-3 py-1.5 text-xs font-semibold text-[#FFF7EC] shadow-sm transition hover:bg-[#C72026]"
            >
              <span>Explore Menu</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/reservations"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-[#FFF7EC] [text-shadow:0_1px_3px_rgba(0,0,0,0.9)] backdrop-blur-[1px] transition hover:border-[#E7AD4E]/70 hover:bg-[#E7AD4E] hover:text-[#101010] hover:[text-shadow:none]"
            >
              <CalendarCheck className="h-3.5 w-3.5" />
              <span>Reserve a Table</span>
            </Link>
          </>
        }
      />

      {/* SAMPLE MENU TRANSPARENCY BANNER + BRAND PILLARS */}
      <section className="relative border-y border-white/10 bg-[#141210] py-16 sm:py-20">
        <div className="ember-glow pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {settings.menuSampleMode && (
            <div className="mb-10 flex items-start gap-3 rounded-2xl border border-[#F47A20]/40 bg-[#F47A20]/10 p-4 text-sm text-[#FFF7EC]/90">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#F47A20]" />
              <div>
                <p className="font-semibold text-[#E7AD4E]">
                  Pre-Launch Verification Notice
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#FFF7EC]/80 sm:text-sm">
                  Menu prices marked <span className="font-bold text-[#F47A20]">SAMPLE</span> are
                  indicative entries pending final confirmation by the {settings.restaurantName}{" "}
                  owner. Street address, verified telephone, and dining hours will appear once
                  confirmed in Admin Settings.
                </p>
              </div>
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-[#1a1715] p-6">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#C72026]/20 text-[#F47A20]">
                <Flame className="h-6 w-6" />
              </div>
              <h2 className="font-display text-2xl font-bold text-[#FFF7EC]">
                Vertical Charcoal Craft
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#FFF7EC]/75">
                Whole chickens hung on individual steel hooks over live glowing coals so natural
                juices seal tenderness while crisp golden skin develops evenly.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#1a1715] p-6">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#E7AD4E]/15 text-[#E7AD4E]">
                <Utensils className="h-6 w-6" />
              </div>
              <h2 className="font-display text-2xl font-bold text-[#FFF7EC]">
                Complete Dastarkhwan
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#FFF7EC]/75">
                Served on steel platters with steaming yellow Sajji rice, clay-oven tandoori naan,
                fresh mint chutney, chilled cumin raita, and crisp salad.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#1a1715] p-6">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#C72026]/20 text-[#C72026]">
                <Users className="h-6 w-6" />
              </div>
              <h2 className="font-display text-2xl font-bold text-[#FFF7EC]">
                Approachable Dining
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#FFF7EC]/75">
                Designed for everyday families, late-evening friends, and takeaway feasts — honest
                mid-range Pakistani pricing in PKR without pretense.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SCENE 2 — COOKING / CRAFT: VIDEO ON RIGHT (60%), CONTENT ON LEFT (40%) */}
      <CinematicScrollSection
        sceneId="scene-2"
        frameCount={scene2.frameCount}
        posterWebp={scene2.posterWebp}
        videoMp4={scene2.videoMp4}
        alt={scene2.alt}
        variant="split-right"
        stages={[
          {
            badge: "01 • STEEL HOOKS & CHARCOAL",
            title: "Hung Above Live Glowing Coals",
            description:
              "Each whole chicken is marinated deeply in rock salt, crushed black pepper, and citrus, then suspended vertically over glowing charcoal embers for balanced radiant roasting.",
          },
          {
            badge: "02 • CHEF'S DISCIPLINE",
            title: "Careful Herb & Lemon Basting",
            description:
              "Our grill master in branded Alzaika blacks monitors smoke and crust color, brushing warm butter-herb baste at the exact moment to keep meat succulent.",
          },
          {
            badge: "03 • CRISP SKIN, JUICY CENTER",
            title: "Zero Shortcuts, True Smoke",
            description:
              "Never steamed in bulk or rushed under gas flames — real charcoal heat imparts an unmistakable roast aroma from skin to bone.",
          },
        ]}
        actions={
          <Link
            href="/our-sajji"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-[#FFF7EC] [text-shadow:0_1px_3px_rgba(0,0,0,0.9)] backdrop-blur-[1px] transition hover:border-[#E7AD4E]/70 hover:bg-[#E7AD4E] hover:text-[#101010] hover:[text-shadow:none]"
          >
            <span>Our Sajji Craft</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      {/* FEATURED MENU PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#E7AD4E] uppercase">
              From the Charcoal Pit
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-[#FFF7EC] sm:text-5xl">
              Featured Sajji &amp; Platters
            </h2>
          </div>
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-[#FFF7EC] transition hover:border-[#E7AD4E]/50 hover:text-[#E7AD4E]"
          >
            <span>View Full Menu</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredItems.map((item) => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* SCENE 3 — DINING: VIDEO ON LEFT (60%), CONTENT ON RIGHT (40%) */}
      <CinematicScrollSection
        sceneId="scene-3"
        frameCount={scene3.frameCount}
        posterWebp={scene3.posterWebp}
        videoMp4={scene3.videoMp4}
        alt={scene3.alt}
        variant="split-left"
        stages={[
          {
            badge: "01 • TWIN WHOLE SAJJI TABLE",
            title: "Made to Tear, Dip & Share",
            description:
              "Two glistening whole chicken Sajjis arrive on steel platters alongside golden Sajji rice, hot tandoori naan, fresh green chutney, raita, and garden salad.",
            align: "left",
          },
          {
            badge: "02 • GENUINE APPRECIATION",
            title: "Flavors That Speak Quietly",
            description:
              "Crisp spiced skin gives way to tender bone-in meat — the kind of honest meal that brings satisfied nods around the table.",
            align: "right",
          },
          {
            badge: "03 • ALZAIKA SAJJI POINT",
            title: "Your Seat Is Waiting",
            description:
              "Order pickup right now, request a family table, or message us directly on WhatsApp.",
            align: "center",
          },
        ]}
        actions={
          <>
            <Link
              href="/order"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C72026]/90 px-3 py-1.5 text-xs font-semibold text-[#FFF7EC] shadow-sm transition hover:bg-[#C72026]"
            >
              <span>Order Now</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/reservations"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-[#FFF7EC] [text-shadow:0_1px_3px_rgba(0,0,0,0.9)] backdrop-blur-[1px] transition hover:border-[#E7AD4E]/70 hover:bg-[#E7AD4E] hover:text-[#101010] hover:[text-shadow:none]"
            >
              <span>Request a Table</span>
            </Link>
          </>
        }
      />

      {/* CONVERSION & TRACKING CTA STRIP */}
      <section className="border-t border-white/10 bg-[#141210] py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold text-[#FFF7EC] sm:text-4xl">
              Ready for Charcoal-Roasted Sajji Tonight?
            </h2>
            <p className="mt-2 text-sm text-[#FFF7EC]/75 sm:text-base">
              Place a pickup order with instant reference tracking, submit a table request for your
              group, or chat directly via WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/menu"
              className="rounded-xl bg-[#C72026] px-5 py-3 text-sm font-semibold text-[#FFF7EC] transition hover:bg-[#b01b21]"
            >
              Start Order
            </Link>
            <Link
              href="/track-order"
              className="rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-[#FFF7EC] transition hover:border-[#E7AD4E]/60"
            >
              Track Order Status
            </Link>
            <Link
              href="/gallery"
              className="rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-[#FFF7EC] transition hover:border-[#E7AD4E]/60"
            >
              View Gallery
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
