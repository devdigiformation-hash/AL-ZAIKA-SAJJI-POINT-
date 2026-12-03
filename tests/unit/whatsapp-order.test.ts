import { describe, expect, it } from "vitest";
import {
  buildWhatsAppOrderHref,
  formatWhatsAppOrderMessage,
} from "@/lib/whatsapp-order";

describe("whatsapp-order", () => {
  it("formats a pickup order with items, modifiers, and PKR total cleanly", () => {
    const msg = formatWhatsAppOrderMessage({
      orderCode: "AZK-2026-0042",
      customerName: "Bilal Ahmed",
      customerPhone: "+923001234567",
      orderMode: "PICKUP",
      pickupTime: "20:30",
      notes: "Less spicy chutney please",
      items: [
        {
          title: "Signature Whole Chicken Sajji",
          portion: "1 Whole Chicken",
          quantity: 2,
          lineTotalPKR: 3600,
          modifiers: ["Extra Green Chili & Lemon Finish"],
          isSample: true,
        },
        {
          title: "Tandoori Naan & Chutney Basket",
          quantity: 1,
          lineTotalPKR: 380,
          isSample: false,
        },
      ],
      subtotalPKR: 3980,
      discountPKR: 100,
      totalPKR: 3880,
    });

    expect(msg).toContain("ALZAIKA SAJJI POINT");
    expect(msg).toContain("AZK-2026-0042");
    expect(msg).toContain("Counter Pickup (Cash on Pickup)");
    expect(msg).toContain("Bilal Ahmed (+923001234567)");
    expect(msg).toContain("Preferred Time: 20:30");
    expect(msg).toContain("1. 2x Signature Whole Chicken Sajji [SAMPLE]");
    expect(msg).toContain("Options: Extra Green Chili & Lemon Finish");
    expect(msg).toContain("2. 1x Tandoori Naan & Chutney Basket");
    expect(msg).toContain("Subtotal: Rs. 3,980");
    expect(msg).toContain("Discount: -Rs. 100");
    expect(msg).toContain("*Total: Rs. 3,880*");
    expect(msg).toContain("Notes: Less spicy chutney please");
  });

  it("formats a delivery order with delivery address and fee and builds a wa.me URL", () => {
    const href = buildWhatsAppOrderHref("+92 321 5099156", {
      customerName: "Usman Tariq",
      customerPhone: "+923219876543",
      orderMode: "DELIVERY",
      deliveryAddress: "House 14, Street 6, Satellite Town",
      items: [
        {
          title: "Twin Whole Sajji Family Feast",
          quantity: 1,
          lineTotalPKR: 4200,
        },
      ],
      subtotalPKR: 4200,
      deliveryFeePKR: 200,
      taxPKR: 0,
      totalPKR: 4400,
    });

    expect(href.startsWith("https://wa.me/923215099156?text=")).toBe(true);
    const decoded = decodeURIComponent(href.split("text=")[1]);
    expect(decoded).toContain("Local Delivery (Cash on Delivery)");
    expect(decoded).toContain("Delivery Address: House 14, Street 6, Satellite Town");
    expect(decoded).toContain("Delivery Fee: Rs. 200");
    expect(decoded).toContain("*Total: Rs. 4,400*");
  });
});
