"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn } from "lucide-react";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/";
  const unauthError = searchParams.get("error") === "unauthorized";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    unauthError ? "Staff or Owner credentials are required to access /admin." : null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Invalid credentials.");
        setLoading(false);
        return;
      }
      const isStaff = ["OWNER", "MANAGER", "STAFF"].includes(data.user.role);
      const target =
        nextPath !== "/" ? nextPath : isStaff ? "/admin" : "/account/orders";
      router.push(target);
      router.refresh();
    } catch {
      setError("Network error during login.");
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-md space-y-5 rounded-3xl border border-white/10 bg-[#181615] p-8"
    >
      <div>
        <p className="text-xs font-semibold tracking-[0.2em] text-[#E7AD4E] uppercase">
          ALZAIKA SAJJI POINT
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold text-[#FFF7EC]">
          Sign In
        </h1>
        <p className="mt-1 text-xs text-[#FFF7EC]/65">
          Customers can view order and reservation history; authorized staff access the Admin
          Portal.
        </p>
      </div>

      <div>
        <label htmlFor="loginEmail" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
          Email Address
        </label>
        <input
          id="loginEmail"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#FFF7EC] focus:border-[#E7AD4E] focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="loginPass" className="mb-1 block text-xs font-medium text-[#FFF7EC]/80">
          Password
        </label>
        <input
          id="loginPass"
          type="password"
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
        <LogIn className="h-4 w-4" />
        <span>{loading ? "Signing In..." : "Sign In"}</span>
      </button>

      <p className="text-center text-xs text-[#FFF7EC]/65">
        New guest?{" "}
        <Link href="/account/register" className="font-semibold text-[#E7AD4E] hover:underline">
          Create a customer account
        </Link>
      </p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="px-4 py-16">
      <React.Suspense
        fallback={
          <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-[#181615] p-8 text-center text-sm text-[#FFF7EC]/65">
            Loading sign-in...
          </div>
        }
      >
        <LoginFormInner />
      </React.Suspense>
    </div>
  );
}
