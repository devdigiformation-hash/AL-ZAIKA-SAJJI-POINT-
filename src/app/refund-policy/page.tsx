import type { Metadata } from "next";
import { PolicyPageView } from "@/components/PolicyPageView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Refund & Cancellation Policy" };

export default function RefundPolicyPage() {
  return (
    <PolicyPageView
      contentKey="refund_policy"
      fallbackTitle="Refund & Cancellation Policy"
    />
  );
}
