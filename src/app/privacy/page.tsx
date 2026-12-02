import type { Metadata } from "next";
import { PolicyPageView } from "@/components/PolicyPageView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return <PolicyPageView contentKey="privacy_policy" fallbackTitle="Privacy Policy" />;
}
