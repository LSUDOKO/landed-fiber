import type { Metadata } from "next";
import { PageShell } from "@/components/site/PageShell";
import { ClaimFlowClient } from "@/components/ClientOnly";

export const metadata: Metadata = {
  title: "You've been sent money · Landed",
  description: "Open this link to claim money sent to you with Landed.",
  referrer: "no-referrer",
  openGraph: { title: "You've been sent money", description: "Inspect a funded testnet hold and authorize settlement to the operator receiver node. No bank payout." },
};

export default function ClaimPage() {
  return (
    <PageShell>
      <ClaimFlowClient />
    </PageShell>
  );
}
