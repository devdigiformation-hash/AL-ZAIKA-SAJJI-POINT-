import { describe, expect, it } from "vitest";
import {
  calculateOrderTotals,
  canTransitionOrderStatus,
  resolveModifiersForItem,
} from "@/lib/order-pricing";

describe("order-pricing", () => {
  it("resolves valid modifiers and rejects invalid groups/options", () => {
    const groups = [
      {
        name: "Spice Profile",
        required: true,
        options: [
          { label: "Classic", priceDeltaPKR: 0 },
          { label: "Extra Masala", priceDeltaPKR: 50 },
        ],
      },
    ];
    const ok = resolveModifiersForItem(groups, [
      { group: "Spice Profile", option: "Extra Masala" },
    ]);
    expect(ok).toHaveLength(1);
    expect(ok[0].priceDeltaPKR).toBe(50);

    expect(() => resolveModifiersForItem(groups, [])).toThrow(/required/i);
    expect(() =>
      resolveModifiersForItem(groups, [{ group: "Spice Profile", option: "Unknown" }])
    ).toThrow(/invalid option/i);
  });

  it("calculates server-side PKR totals accurately without applying delivery fee on pickup", () => {
    const totals = calculateOrderTotals({
      lines: [
        {
          menuItemId: "1",
          title: "Signature Whole Chicken Sajji",
          portion: "1 Whole",
          basePricePKR: 1750,
          quantity: 2,
          resolvedModifiers: [{ group: "Spice", option: "Extra", priceDeltaPKR: 50 }],
          unitPricePKR: 1800,
          lineTotalPKR: 3600,
          taxPercent: 0,
          isSample: true,
        },
      ],
      orderMode: "PICKUP",
      deliveryFeePKR: 250,
      defaultTaxPercent: 0,
      discountPKR: 200,
    });
    expect(totals.subtotalPKR).toBe(3600);
    expect(totals.deliveryFeePKR).toBe(0);
    expect(totals.discountPKR).toBe(200);
    expect(totals.totalPKR).toBe(3400);
  });

  it("applies delivery fee when delivery mode is active", () => {
    const totals = calculateOrderTotals({
      lines: [
        {
          menuItemId: "1",
          title: "Sajji",
          portion: "1 Whole",
          basePricePKR: 1750,
          quantity: 1,
          resolvedModifiers: [],
          unitPricePKR: 1750,
          lineTotalPKR: 1750,
          taxPercent: 10,
          isSample: false,
        },
      ],
      orderMode: "DELIVERY",
      deliveryFeePKR: 200,
      defaultTaxPercent: 10,
    });
    expect(totals.deliveryFeePKR).toBe(200);
    expect(totals.taxPKR).toBe(175);
    expect(totals.totalPKR).toBe(2125);
  });

  it("enforces valid order state machine transitions", () => {
    expect(canTransitionOrderStatus("PENDING", "ACCEPTED")).toBe(true);
    expect(canTransitionOrderStatus("PENDING", "COMPLETED")).toBe(false);
    expect(canTransitionOrderStatus("READY", "COMPLETED")).toBe(true);
    expect(canTransitionOrderStatus("COMPLETED", "CANCELLED")).toBe(false);
  });
});
