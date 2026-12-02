"use client";

import React, { useState } from "react";
import { CalendarCheck, CheckCircle2, Info } from "lucide-react";

interface ReservationFormClientProps {
  supportsLiveSlots: boolean;
  maxPartySize: number;
  defaultUser?: { name: string; email: string } | null;
}

export function ReservationFormClient({
  supportsLiveSlots,
  maxPartySize,
  defaultUser,
}: ReservationFormClientProps) {
  const today = new Date().toISOString().slice(0, 10);
  const [customerName, setCustomerName] = useState(defaultUser?.name ?? "");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState(defaultUser?.email ?? "");
  const [partySize, setPartySize] = useState(4);
  const [requestedDate, setRequestedDate] = useState(today);
  const [requestedTime, setRequestedTime] = useState("20:00");
  const [seatingPreference, setSeatingPreference] = useState("Indoor Family Hall");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{
    reservationCode: string;
    mode: string;
    status: string;
    requestedDate: string;
    requestedTime: string;
    partySize: number;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          partySize: Number(partySize),
          requestedDate,
          requestedTime,
          seatingPreference,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to submit reservation.");
      } else {
        setCreated(data.reservation);
      }
    } catch {
      setError("Network error while submitting reservation.");
    } finally {
      setSubmitting(false);
    }
  };

  if (created) {
    return (
      <div className="rounded-3xl border border-[#E7AD4E]/40 bg-[#181615] p-8">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="h-8 w-8 text-[#25D366]" />
          <div>
            <p className="text-xs font-semibold text-[#E7AD4E] uppercase">
              {created.mode === "CONFIRMED_SLOT"
                ? "Table Slot Reserved"
                : "Table Enquiry Request Received"}
            </p>
            <h2 className="font-display text-3xl font-bold text-[#FFF7EC]">
              {created.reservationCode}
            </h2>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-[#FFF7EC]/80">
          {created.mode === "CONFIRMED_SLOT"
            ? `Your table for ${created.partySize} guests on ${created.requestedDate} at ${created.requestedTime} (Asia/Karachi) is confirmed.`
            : `Your request for ${created.partySize} guests on ${created.requestedDate} at ${created.requestedTime} has been logged (${created.status}). Our team will confirm availability once dining capacity rules are verified.`}
        </p>
        <button
          type="button"
          onClick={() => setCreated(null)}
          className="mt-6 rounded-xl border border-white/20 px-5 py-2.5 text-sm font-semibold text-[#FFF7EC] hover:border-[#E7AD4E]"
        >
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-3xl border border-white/10 bg-[#181615] p-6 sm:p-8"
    >
      <div className="flex items-start gap-3 rounded-xl border border-[#E7AD4E]/30 bg-[#E7AD4E]/10 p-4 text-xs text-[#FFF7EC]/85">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#E7AD4E]" />
        <span>
          {supportsLiveSlots
            ? "Verified dining hours and live table seat capacity are active. Confirmed slots prevent overlapping double-bookings."
            : "Enquiry Mode Active: Verified dining hours and table capacity are pending owner configuration in Admin Settings. Submissions create a tracked reservation request rather than claiming automated slot availability."}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="resName" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
            Full Name *
          </label>
          <input
            id="resName"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="e.g. Bilal Ahmed"
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="resPhone" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
            Mobile Number (+92 or 03XX) *
          </label>
          <input
            id="resPhone"
            type="tel"
            required
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="+92 321 5099156"
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="resEmail" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
            Email (Optional)
          </label>
          <input
            id="resEmail"
            type="email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="partySize" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
            Party Size (Max {maxPartySize}) *
          </label>
          <input
            id="partySize"
            type="number"
            min={1}
            max={maxPartySize}
            required
            value={partySize}
            onChange={(e) => setPartySize(Number(e.target.value))}
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="resDate" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
            Preferred Date *
          </label>
          <input
            id="resDate"
            type="date"
            min={today}
            required
            value={requestedDate}
            onChange={(e) => setRequestedDate(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="resTime" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
            Preferred Time (Asia/Karachi) *
          </label>
          <input
            id="resTime"
            type="time"
            required
            value={requestedTime}
            onChange={(e) => setRequestedTime(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="seatingPref" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
          Seating Preference
        </label>
        <select
          id="seatingPref"
          value={seatingPreference}
          onChange={(e) => setSeatingPreference(e.target.value)}
          className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
        >
          <option value="Indoor Family Hall">Indoor Family Hall</option>
          <option value="Outdoor Patio Seating">Outdoor Patio Seating</option>
          <option value="No Preference">No Preference</option>
        </select>
      </div>

      <div>
        <label htmlFor="resNotes" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
          Special Requests (Pre-ordering whole Sajji, accessibility, high chair)
        </label>
        <textarea
          id="resNotes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
        />
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-[#C72026]/50 bg-[#C72026]/15 p-3 text-xs">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C72026] px-6 py-3.5 text-sm font-semibold text-[#FFF7EC] shadow-lg shadow-[#C72026]/25 transition hover:bg-[#b01b21] disabled:opacity-50"
      >
        <CalendarCheck className="h-4 w-4" />
        <span>
          {submitting
            ? "Submitting..."
            : supportsLiveSlots
            ? "Confirm Table Reservation"
            : "Submit Reservation Request"}
        </span>
      </button>
    </form>
  );
}
