"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to register.");
        setLoading(false);
        return;
      }
      router.push("/account/orders");
      router.refresh();
    } catch {
      setError("Network error while creating account.");
      setLoading(false);
    }
  };

  return (
    <div className="px-4 py-16">
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-md space-y-4 rounded-3xl border border-white/10 bg-[#181615] p-8"
      >
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-[#E7AD4E] uppercase">
            Guest Account
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#FFF7EC]">
            Create Account
          </h1>
        </div>

        <div>
          <label htmlFor="regName" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
            Full Name
          </label>
          <input
            id="regName"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="regPhone" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
            Mobile Number (+92 or 03XX)
          </label>
          <input
            id="regPhone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+92 321 5099156"
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="regEmail" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
            Email Address
          </label>
          <input
            id="regEmail"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="regPass" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
            Password (min 8 characters)
          </label>
          <input
            id="regPass"
            type="password"
            minLength={8}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C72026] px-5 py-3 text-sm font-semibold text-[#FFF7EC] transition hover:bg-[#b01b21] disabled:opacity-50"
        >
          <UserPlus className="h-4 w-4" />
          <span>{loading ? "Creating..." : "Create Account"}</span>
        </button>

        <p className="text-center text-xs text-[#FFF7EC]/65">
          Already registered?{" "}
          <Link href="/account/login" className="font-semibold text-[#E7AD4E] hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
