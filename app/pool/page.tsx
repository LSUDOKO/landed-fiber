import type { Metadata } from "next";
import { PageShell } from "@/components/site/PageShell";
import { PoolFlowClient } from "@/components/ClientOnly";

export const metadata: Metadata = { referrer: "no-referrer", title: "Family pool · Landed", description: "Contribute distinct Fiber invoices to a shared family goal with coordinated settlement." };

export default function PoolPage() {
  return (
    <PageShell wide>
      <PoolFlowClient />
    </PageShell>
  );
}
