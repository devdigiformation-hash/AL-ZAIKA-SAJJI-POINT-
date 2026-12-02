"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, ShoppingBag, User, ShieldCheck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { BRAND } from "@/lib/constants";

interface NavbarProps {
  sessionUser?: {
    name: string;
    role: string;
  } | null;
}

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/our-sajji", label: "Our Sajji" },
  { href: "/about", label: "About" },
  { href: "/reservations", label: "Reservations" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({ sessionUser }: NavbarProps) {
  const pathname = usePathname();
  const { totalCount } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isStaff =
    sessionUser && ["OWNER", "MANAGER", "STAFF"].includes(sessionUser.role);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#101010]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6 lg:px-8">
        {/* Compact Branded Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 rounded-lg focus-visible:outline-none"
          aria-label={`${BRAND.name} Home`}
        >
          <div className="relative h-11 w-11 overflow-hidden rounded-xl border border-[#E7AD4E]/35 bg-black shadow-md shadow-black/50 sm:h-12 sm:w-12">
            <Image
              src="/assets/brand/logo-square-512.webp"
              alt="Alzaika Sajji Point logo"
              fill
              sizes="48px"
              className="object-cover"
              priority
            />
          </div>
          <div className="leading-tight">
            <span className="font-display block text-base font-bold tracking-wide text-[#FFF7EC] sm:text-lg">
              ALZAIKA
            </span>
            <span className="block text-[11px] font-semibold tracking-[0.18em] text-[#E7AD4E] uppercase">
              Sajji Point
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#C72026]/20 text-[#E7AD4E]"
                    : "text-[#FFF7EC]/85 hover:bg-white/5 hover:text-[#FFF7EC]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isStaff ? (
            <Link
              href="/admin"
              className="hidden items-center gap-1.5 rounded-lg border border-[#E7AD4E]/40 bg-[#E7AD4E]/10 px-3 py-2 text-xs font-semibold text-[#E7AD4E] transition hover:bg-[#E7AD4E]/20 sm:inline-flex"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin
            </Link>
          ) : (
            <Link
              href={sessionUser ? "/account/orders" : "/account/login"}
              className="hidden items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-[#FFF7EC]/85 transition hover:border-white/30 hover:text-[#FFF7EC] sm:inline-flex"
            >
              <User className="h-4 w-4 text-[#E7AD4E]" />
              {sessionUser ? sessionUser.name.split(" ")[0] : "Account"}
            </Link>
          )}

          <Link
            href="/order"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#C72026] px-3 py-2 text-xs font-semibold text-[#FFF7EC] shadow-md shadow-[#C72026]/25 transition hover:bg-[#b01b21] sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" />
            <span>Order Now</span>
            {totalCount > 0 && (
              <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#E7AD4E] px-1.5 text-[11px] font-bold text-[#101010]">
                {totalCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-[#FFF7EC] transition hover:bg-white/10 lg:hidden"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Accessible Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#141210] px-4 py-4 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-[#C72026]/20 text-[#E7AD4E]"
                      : "text-[#FFF7EC]/90 hover:bg-white/5"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="my-2 border-t border-white/10" />
            <Link
              href="/track-order"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#FFF7EC]/85 hover:bg-white/5"
            >
              Track Order
            </Link>
            <Link
              href="/gallery"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#FFF7EC]/85 hover:bg-white/5"
            >
              Gallery
            </Link>
            {isStaff ? (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[#E7AD4E] hover:bg-white/5"
              >
                Owner / Staff Admin Panel
              </Link>
            ) : (
              <Link
                href={sessionUser ? "/account/orders" : "/account/login"}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#FFF7EC]/85 hover:bg-white/5"
              >
                {sessionUser ? "My Orders & Reservations" : "Sign In / Register"}
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
