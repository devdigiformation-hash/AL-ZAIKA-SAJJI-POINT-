import { BRAND } from "./constants";

export function formatPKR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) {
    return "Price Pending Owner Confirmation";
  }
  return `Rs. ${new Intl.NumberFormat("en-PK", {
    maximumFractionDigits: 0,
  }).format(amount)}`;
}

export function formatKarachiDateTime(dateInput: Date | string): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat("en-PK", {
    timeZone: BRAND.timezone,
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function formatKarachiDate(dateInput: Date | string): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: BRAND.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function normalizePakistanPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("92") && digits.length === 12) {
    return `+${digits}`;
  }
  if (digits.startsWith("03") && digits.length === 11) {
    return `+92${digits.slice(1)}`;
  }
  if (digits.startsWith("3") && digits.length === 10) {
    return `+92${digits}`;
  }
  return raw.trim();
}

export function getPhoneLast4(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.slice(-4);
}

export function generateReferenceCode(prefix: "AZP" | "RES"): string {
  const now = new Date();
  const ymd = formatKarachiDate(now).replace(/-/g, "").slice(2);
  const rand = Math.floor(1000 + Math.random() * 9000);
  const suffix = Math.random().toString(36).slice(2, 4).toUpperCase();
  return `${prefix}-${ymd}-${rand}${suffix}`;
}
