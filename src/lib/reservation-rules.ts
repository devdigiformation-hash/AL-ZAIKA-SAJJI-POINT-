export function timeToMinutes(hhmm: string): number {
  const [hh, mm] = hhmm.split(":").map(Number);
  return hh * 60 + mm;
}

export function intervalsOverlap(
  startA: number,
  durationA: number,
  startB: number,
  durationB: number
): boolean {
  const endA = startA + durationA;
  const endB = startB + durationB;
  return startA < endB && startB < endA;
}

export interface OpeningHourDay {
  day: string;
  open: string;
  close: string;
  closed: boolean;
}

export function isWithinOpeningHours(
  dateStr: string,
  timeStr: string,
  openingHours: unknown
): boolean {
  if (!Array.isArray(openingHours) || openingHours.length === 0) {
    return false;
  }
  const date = new Date(`${dateStr}T12:00:00+05:00`);
  const dayNames = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const dayName = dayNames[date.getUTCDay()];
  const match = (openingHours as OpeningHourDay[]).find(
    (entry) => entry.day?.toLowerCase() === dayName.toLowerCase()
  );
  if (!match || match.closed) return false;

  const targetMins = timeToMinutes(timeStr);
  const openMins = timeToMinutes(match.open);
  let closeMins = timeToMinutes(match.close);
  if (closeMins <= openMins) {
    closeMins += 24 * 60;
  }
  const adjustedTarget = targetMins < openMins ? targetMins + 24 * 60 : targetMins;
  return adjustedTarget >= openMins && adjustedTarget <= closeMins - 30;
}

export function computeRemainingCapacity(params: {
  totalCapacity: number;
  requestedTime: string;
  durationMinutes?: number;
  existingReservations: Array<{
    requestedTime: string;
    durationMinutes: number;
    partySize: number;
    status: string;
  }>;
}): number {
  const reqStart = timeToMinutes(params.requestedTime);
  const reqDur = params.durationMinutes ?? 90;
  let usedSeats = 0;

  for (const res of params.existingReservations) {
    if (res.status === "CANCELLED") continue;
    const resStart = timeToMinutes(res.requestedTime);
    if (intervalsOverlap(reqStart, reqDur, resStart, res.durationMinutes)) {
      usedSeats += res.partySize;
    }
  }
  return Math.max(0, params.totalCapacity - usedSeats);
}
