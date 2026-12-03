import { BRAND, buildWhatsAppHref } from "./constants";
import { formatPKR } from "./format";

export interface WhatsAppOrderLine {
  title: string;
  portion?: string;
  quantity: number;
  lineTotalPKR: number;
  modifiers?: string[];
  isSample?: boolean;
}

export interface WhatsAppOrderPayload {
  orderCode?: string;
  customerName: string;
  customerPhone: string;
  orderMode: "PICKUP" | "DELIVERY" | "ENQUIRY";
  pickupTime?: string | null;
  deliveryAddress?: string | null;
  notes?: string | null;
  items: WhatsAppOrderLine[];
  subtotalPKR: number;
  deliveryFeePKR?: number;
  taxPKR?: number;
  discountPKR?: number;
  totalPKR: number;
}

export function formatWhatsAppOrderMessage(payload: WhatsAppOrderPayload): string {
  const modeLabel =
    payload.orderMode === "PICKUP"
      ? "Counter Pickup (Cash on Pickup)"
      : payload.orderMode === "DELIVERY"
      ? "Local Delivery (Cash on Delivery)"
      : "Order Enquiry";

  const lines: string[] = [
    `Assalam-o-Alaikum,`,
    `*${BRAND.name} — Order Details*`,
  ];

  if (payload.orderCode) {
    lines.push(`Reference: ${payload.orderCode}`);
  }
  lines.push(`Order Mode: ${modeLabel}`);
  lines.push(`Customer: ${payload.customerName} (${payload.customerPhone})`);

  if (payload.orderMode === "DELIVERY" && payload.deliveryAddress) {
    lines.push(`Delivery Address: ${payload.deliveryAddress}`);
  } else if (payload.pickupTime) {
    lines.push(`Preferred Time: ${payload.pickupTime}`);
  }

  lines.push("");
  lines.push("*Selected Items:*");
  payload.items.forEach((item, idx) => {
    const sampleTag = item.isSample ? " [SAMPLE]" : "";
    lines.push(
      `${idx + 1}. ${item.quantity}x ${item.title}${sampleTag} — ${formatPKR(item.lineTotalPKR)}`
    );
    if (item.modifiers && item.modifiers.length > 0) {
      lines.push(`   Options: ${item.modifiers.join(", ")}`);
    }
  });

  lines.push("");
  lines.push(`Subtotal: ${formatPKR(payload.subtotalPKR)}`);
  if (payload.deliveryFeePKR && payload.deliveryFeePKR > 0) {
    lines.push(`Delivery Fee: ${formatPKR(payload.deliveryFeePKR)}`);
  }
  if (payload.taxPKR && payload.taxPKR > 0) {
    lines.push(`Tax: ${formatPKR(payload.taxPKR)}`);
  }
  if (payload.discountPKR && payload.discountPKR > 0) {
    lines.push(`Discount: -${formatPKR(payload.discountPKR)}`);
  }
  lines.push(`*Total: ${formatPKR(payload.totalPKR)}*`);

  if (payload.notes) {
    lines.push(`Notes: ${payload.notes}`);
  }

  return lines.join("\n");
}

export function buildWhatsAppOrderHref(
  whatsappNumber: string,
  payload: WhatsAppOrderPayload
): string {
  return buildWhatsAppHref(whatsappNumber, formatWhatsAppOrderMessage(payload));
}
