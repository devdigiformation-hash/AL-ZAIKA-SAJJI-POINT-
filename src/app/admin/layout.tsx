import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import { AdminNav } from "@/components/AdminNav";
import { SignOutButton } from "@/components/SignOutButton";

export const metadata: Metadata = {
  title: "Admin Operations",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSessionUser();
  if (!session || !isStaffRole(session.role)) {
    redirect("/account/login?next=/admin");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <span className="rounded-full border border-[#E7AD4E]/40 bg-[#E7AD4E]/15 px-3 py-0.5 text-[11px] font-bold text-[#E7AD4E] uppercase">
            {session.role} ACCESS
          </span>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#FFF7EC]">
            ALZAIKA SAJJI POINT — Admin Portal
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-[#FFF7EC]/70">{session.email}</span>
          <SignOutButton />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <AdminNav role={session.role} />
        </aside>
        <div className="min-w-0 lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
