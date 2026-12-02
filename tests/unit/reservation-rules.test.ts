import { describe, expect, it } from "vitest";
import { computeRemainingCapacity, intervalsOverlap } from "@/lib/reservation-rules";
import { pakistanPhoneSchema } from "@/lib/validation";
import { normalizePakistanPhone } from "@/lib/format";

describe("reservation-rules", () => {
  it("detects overlapping dining intervals and excludes cancelled bookings", () => {
    expect(intervalsOverlap(19 * 60, 90, 20 * 60, 90)).toBe(true);
    expect(intervalsOverlap(18 * 60, 90, 20 * 60, 90)).toBe(false);

    const remaining = computeRemainingCapacity({
      totalCapacity: 20,
      requestedTime: "20:00",
      durationMinutes: 90,
      existingReservations: [
        { requestedTime: "19:30", durationMinutes: 90, partySize: 6, status: "CONFIRMED" },
        { requestedTime: "20:00", durationMinutes: 90, partySize: 8, status: "CANCELLED" },
      ],
    });
    expect(remaining).toBe(14);
  });

  it("validates and normalizes Pakistani mobile numbers", () => {
    expect(pakistanPhoneSchema.safeParse("+92 321 5099156").success).toBe(true);
    expect(pakistanPhoneSchema.safeParse("03215099156").success).toBe(true);
    expect(pakistanPhoneSchema.safeParse("12345").success).toBe(false);
    expect(normalizePakistanPhone("0321 5099156")).toBe("+923215099156");
  });
});
