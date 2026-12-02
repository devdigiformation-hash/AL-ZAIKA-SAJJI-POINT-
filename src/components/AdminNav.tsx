"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  CalendarDays,
  Utensils,
  Users,
  FileText,
  Settings,
  BarChart3,
  Shield,
  History,
} from "lucide-react";

interface AdminNavProps {
  role: string;
}

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, minRole: "STAFF" },
  { href: "/admin/orders", label: "Orders Board", icon: ClipboardList, minRole: "STAFF" },
  { href: "/admin/reservations", label: "Reservations", icon: CalendarDays, minRole: "STAFF" },
  { href: "/admin/customers", label: "Customers", icon: Users, minRole: "STAFF" },
  { href: "/admin/menu", label: "Menu & Media", icon: Utensils, minRole: "MANAGER" },
  { href: "/admin/content", label: "Content & Enquiries", icon: FileText, minRole: "MANAGER" },
  { href: "/admin/reports", label: "Reports & Exports", icon: BarChart3, minRole: "MANAGER" },
  { href: "/admin/settings", label: "Settings", icon: Settings, minRole: "MANAGER" },
  { href: "/admin/audit", label: "Audit Log", icon: History, minRole: "MANAGER" },
  { href: "/admin/staff", label: "Staff Access", icon: Shield, minRole: "OWNER" },
];

const ROLE_WEIGHT: Record<string, number> = {
  STAFF: 1,
  MANAGER: 2,
  OWNER: 3,
};

export function AdminNav({ role }: AdminNavProps) {
  const pathname = usePathname();
  const weight = ROLE_WEIGHT[role] ?? 0;

  return (
    <nav aria-label="Admin sections" className="flex flex-wrap gap-2 lg:flex-col">
      {LINKS.filter((l) => weight >= (ROLE_WEIGHT[l.minRole] ?? 99)).map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition sm:text-sm ${
              active
                ? "bg-[#C72026] text-[#FFF7EC]"
                : "border border-white/10 bg-[#181615] text-[#FFF7EC]/80 hover:border-[#E7AD4E]/45 hover:text-[#FFF7EC]"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
