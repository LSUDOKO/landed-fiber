import type { Metadata } from "next";
import { PageShell } from "@/components/site/PageShell";
import { PoolFlowClient } from "@/components/ClientOnly";

export const metadata: Metadata = { title: "Family pool · Landed", description: "Siblings abroad chip into one Fiber hold invoice for a shared goal at home." };

export default function PoolPage() {
  return (
    <PageShell wide>
      <PoolFlowClient />
    </PageShell>
  );
}
