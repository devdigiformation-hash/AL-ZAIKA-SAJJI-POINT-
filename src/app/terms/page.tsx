import type { Metadata } from "next";
import { PolicyPageView } from "@/components/PolicyPageView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return <PolicyPageView contentKey="terms_of_service" fallbackTitle="Terms of Service" />;
}
