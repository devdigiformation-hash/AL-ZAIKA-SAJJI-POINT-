import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, MessageCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import { getRestaurantSettings } from "@/lib/settings";
import { verifyOrderAccessToken } from "@/lib/order-access";
import { buildWhatsAppOrderHref } from "@/lib/whatsapp-order";
import { formatKarachiDateTime, formatPKR, getPhoneLast4 } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const [{ id }, sp, session, settings] = await Promise.all([
    params,
    searchParams,
    getSessionUser(),
    getRestaurantSettings(),
  ]);

  const order = await prisma.order.findFirst({
    where: { OR: [{ orderCode: id.toUpperCase() }, { id }] },
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!order) {
    notFound();
  }

  const isStaff = session && isStaffRole(session.role);
  const isOwnerCustomer = session && order.userId === session.sub;
  const hasToken = verifyOrderAccessToken(order.orderCode, sp.token ?? "");

  if (!isStaff && !isOwnerCustomer && !hasToken) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-bold text-[#FFF7EC]">
          Reference Verification Required
        </h1>
        <p className="mt-3 text-sm text-[#FFF7EC]/75">
          To protect customer privacy, please verify your order using your reference code and
          phone digits on the Track Order page.
        </p>
        <Link
          href="/track-order"
          className="mt-6 inline-flex rounded-xl bg-[#C72026] px-6 py-3 text-sm font-semibold text-[#FFF7EC]"
        >
          Go to Track Order
        </Link>
      </div>
    );
  }

  const waHref = buildWhatsAppOrderHref(settings.whatsappNumber, {
    orderCode: order.orderCode,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    orderMode: order.orderMode,
    pickupTime: order.pickupTime,
    deliveryAddress: order.deliveryAddress,
    notes: order.notes,
    items: order.items.map((item) => {
      const mods = Array.isArray(item.modifiersSnapshot)
        ? (item.modifiersSnapshot as Array<{ group?: string; option?: string }>).map(
            (m) => `${m.group ?? ""}: ${m.option ?? ""}`
          )
        : [];
      return {
        title: item.titleSnapshot,
        portion: item.portionSnapshot,
        quantity: item.quantity,
        lineTotalPKR: item.lineTotalPKR,
        modifiers: mods,
        isSample: item.isSampleSnapshot,
      };
    }),
    subtotalPKR: order.subtotalPKR,
    deliveryFeePKR: order.deliveryFeePKR,
    taxPKR: order.taxPKR,
    discountPKR: order.discountPKR,
    totalPKR: order.totalPKR,
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-3xl border border-[#E7AD4E]/35 bg-[#181615] p-6 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-9 w-9 shrink-0 text-[#25D366]" />
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#E7AD4E] uppercase">
                Order Reference Recorded
              </p>
              <h1 className="font-display text-3xl font-bold text-[#FFF7EC] sm:text-4xl">
                {order.orderCode}
              </h1>
            </div>
          </div>

          <span className="rounded-full border border-[#E7AD4E]/40 bg-[#E7AD4E]/15 px-3.5 py-1.5 text-xs font-bold tracking-wider text-[#E7AD4E] uppercase">
            {order.status}
          </span>
        </div>

        <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs text-[#FFF7EC]/55">Placed (Asia/Karachi)</p>
            <p className="font-medium text-[#FFF7EC]">
              {formatKarachiDateTime(order.createdAt)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#FFF7EC]/55">Fulfillment &amp; Payment</p>
            <p className="font-medium text-[#FFF7EC]">
              {order.orderMode} •{" "}
              {order.paymentMethod.replaceAll("_", " ")} ({order.paymentStatus.replaceAll("_", " ")})
            </p>
          </div>
          <div>
            <p className="text-xs text-[#FFF7EC]/55">Guest Name</p>
            <p className="font-medium text-[#FFF7EC]">{order.customerName}</p>
          </div>
          <div>
            <p className="text-xs text-[#FFF7EC]/55">Phone (Track Suffix)</p>
            <p className="font-medium text-[#FFF7EC]">
              Ends in {getPhoneLast4(order.customerPhone)}
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-white/10 bg-[#101010] p-5">
          <h2 className="font-display text-xl font-bold text-[#FFF7EC]">
            Itemized Snapshot
          </h2>
          <div className="mt-3 divide-y divide-white/10 text-sm">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between py-2.5">
                <div>
                  <p className="font-medium text-[#FFF7EC]">
                    {item.quantity} × {item.titleSnapshot}
                    {item.isSampleSnapshot && (
                      <span className="ml-2 rounded bg-[#F47A20]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#F47A20]">
                        SAMPLE
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-[#FFF7EC]/60">{item.portionSnapshot}</p>
                </div>
                <p className="font-semibold text-[#E7AD4E]">
                  {formatPKR(item.lineTotalPKR)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-1.5 border-t border-white/10 pt-3 text-sm">
            <div className="flex justify-between text-[#FFF7EC]/75">
              <span>Subtotal</span>
              <span>{formatPKR(order.subtotalPKR)}</span>
            </div>
            {order.deliveryFeePKR > 0 && (
              <div className="flex justify-between text-[#FFF7EC]/75">
                <span>Delivery</span>
                <span>{formatPKR(order.deliveryFeePKR)}</span>
              </div>
            )}
            {order.discountPKR > 0 && (
              <div className="flex justify-between text-[#25D366]">
                <span>Discount</span>
                <span>-{formatPKR(order.discountPKR)}</span>
              </div>
            )}
            <div className="flex justify-between pt-1 text-base font-bold text-[#E7AD4E]">
              <span>Total</span>
              <span>{formatPKR(order.totalPKR)}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-2 rounded-xl border border-white/10 bg-[#101010] p-3.5 text-xs text-[#FFF7EC]/75">
          <Clock className="h-4 w-4 shrink-0 text-[#F47A20]" />
          <span>
            Save your reference <strong className="text-[#FFF7EC]">{order.orderCode}</strong> and
            last 4 phone digits to check live preparation progress anytime on{" "}
            <Link href="/track-order" className="text-[#E7AD4E] underline">
              Track Order
            </Link>
            .
          </span>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-semibold text-[#101010] transition hover:bg-[#20bd5a]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Open Itemized Order in WhatsApp</span>
          </a>
          <Link
            href="/menu"
            className="rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-[#FFF7EC] hover:border-[#E7AD4E]"
          >
            Back to Menu
          </Link>
        </div>
        <p className="mt-3 text-xs text-[#FFF7EC]/60">
          Your order reference is saved above. Opening WhatsApp pre-fills your items, quantities,
          and total — your message is only sent once you tap Send inside WhatsApp.
        </p>
      </div>
    </div>
  );
}
