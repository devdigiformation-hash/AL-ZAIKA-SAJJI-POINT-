import { OrderStatus } from "@prisma/client";

export interface ModifierOption {
  label: string;
  priceDeltaPKR: number;
}

export interface ModifierGroup {
  name: string;
  required?: boolean;
  options: ModifierOption[];
}

export interface SelectedModifierInput {
  group: string;
  option: string;
}

export interface OrderCalculationLine {
  menuItemId: string;
  title: string;
  portion: string;
  basePricePKR: number;
  quantity: number;
  resolvedModifiers: Array<{ group: string; option: string; priceDeltaPKR: number }>;
  unitPricePKR: number;
  lineTotalPKR: number;
  taxPercent: number;
  isSample: boolean;
}

export function resolveModifiersForItem(
  groups: ModifierGroup[],
  selected: SelectedModifierInput[]
): Array<{ group: string; option: string; priceDeltaPKR: number }> {
  const resolved: Array<{ group: string; option: string; priceDeltaPKR: number }> = [];
  for (const sel of selected) {
    const grp = groups.find((g) => g.name.toLowerCase() === sel.group.toLowerCase());
    if (!grp) {
      throw new Error(`Invalid modifier group "${sel.group}".`);
    }
    const opt = grp.options.find((o) => o.label.toLowerCase() === sel.option.toLowerCase());
    if (!opt) {
      throw new Error(`Invalid option "${sel.option}" in "${sel.group}".`);
    }
    resolved.push({
      group: grp.name,
      option: opt.label,
      priceDeltaPKR: Math.max(0, Math.round(opt.priceDeltaPKR)),
    });
  }
  for (const grp of groups) {
    if (grp.required) {
      const hasMatch = resolved.some((r) => r.group === grp.name);
      if (!hasMatch) {
        throw new Error(`Modifier "${grp.name}" is required.`);
      }
    }
  }
  return resolved;
}

export function calculateOrderTotals(params: {
  lines: OrderCalculationLine[];
  orderMode: "PICKUP" | "DELIVERY" | "ENQUIRY";
  deliveryFeePKR: number;
  defaultTaxPercent: number;
  discountPKR?: number;
}): {
  subtotalPKR: number;
  deliveryFeePKR: number;
  taxPKR: number;
  discountPKR: number;
  totalPKR: number;
} {
  const subtotalPKR = params.lines.reduce((acc, l) => acc + l.lineTotalPKR, 0);
  const deliveryFeePKR =
    params.orderMode === "DELIVERY" ? Math.max(0, Math.round(params.deliveryFeePKR)) : 0;
  const discountPKR = Math.min(subtotalPKR, Math.max(0, Math.round(params.discountPKR ?? 0)));

  const taxableBase = Math.max(0, subtotalPKR - discountPKR);
  const effectiveTaxRate =
    params.lines.length > 0
      ? params.lines.reduce((sum, l) => sum + l.taxPercent * l.lineTotalPKR, 0) /
        Math.max(1, subtotalPKR)
      : params.defaultTaxPercent;
  const taxPKR = Math.round((taxableBase * (effectiveTaxRate || params.defaultTaxPercent)) / 100);
  const totalPKR = Math.max(0, taxableBase + deliveryFeePKR + taxPKR);

  return { subtotalPKR, deliveryFeePKR, taxPKR, discountPKR, totalPKR };
}

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["ACCEPTED", "CANCELLED"],
  ACCEPTED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY", "CANCELLED"],
  READY: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function canTransitionOrderStatus(from: OrderStatus, to: OrderStatus): boolean {
  if (from === to) return false;
  return ALLOWED_TRANSITIONS[from].includes(to);
}
