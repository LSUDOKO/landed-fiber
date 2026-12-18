import type { Metadata } from "next";
import { PageShell } from "@/components/site/PageShell";
import { KeysendTipClient, RequestFlowClient } from "@/components/ClientOnly";

export const metadata: Metadata = { title: "Ask for money · Landed", description: "Request an indicative local amount and share a prefilled Fiber testnet transfer link." };

export default function RequestPage() {
  return (
    <PageShell wide>
      <RequestFlowClient />
      <KeysendTipClient />
    </PageShell>
  );
}
