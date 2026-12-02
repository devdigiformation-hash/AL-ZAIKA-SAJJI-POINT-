"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function ContactFormClient() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          subject,
          message,
          honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to submit enquiry.");
      } else {
        setSent(true);
        setName("");
        setPhone("");
        setEmail("");
        setSubject("");
        setMessage("");
      }
    } catch {
      setError("Network error while sending message.");
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="rounded-2xl border border-[#25D366]/40 bg-[#181615] p-8">
        <CheckCircle2 className="h-8 w-8 text-[#25D366]" />
        <h2 className="font-display mt-3 text-2xl font-bold text-[#FFF7EC]">
          Enquiry Sent
        </h2>
        <p className="mt-2 text-sm text-[#FFF7EC]/80">
          Thank you for contacting ALZAIKA SAJJI POINT. Your message has been saved for the
          team.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-5 rounded-xl border border-white/20 px-4 py-2 text-xs font-semibold text-[#FFF7EC] hover:border-[#E7AD4E]"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-3xl border border-white/10 bg-[#181615] p-6 sm:p-8"
    >
      <h2 className="font-display text-2xl font-bold text-[#FFF7EC]">
        Send an Enquiry
      </h2>

      {/* Anti-spam honeypot hidden from legitimate users */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cName" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
            Your Name *
          </label>
          <input
            id="cName"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="cPhone" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
            Phone (+92 or 03XX) *
          </label>
          <input
            id="cPhone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+92 321 5099156"
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="cEmail" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
          Email (Optional)
        </label>
        <input
          id="cEmail"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="cSubject" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
          Subject *
        </label>
        <input
          id="cSubject"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Catering, group Sajji order, or feedback"
          className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="cMessage" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
          Message *
        </label>
        <textarea
          id="cMessage"
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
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
        className="inline-flex items-center gap-2 rounded-xl bg-[#C72026] px-6 py-3 text-sm font-semibold text-[#FFF7EC] transition hover:bg-[#b01b21] disabled:opacity-50"
      >
        <Send className="h-4 w-4" />
        <span>{submitting ? "Sending..." : "Submit Enquiry"}</span>
      </button>
    </form>
  );
}
