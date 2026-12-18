"use client";
import useSWR from "swr";
import { fetcher } from "@/lib/api-types";
import { formatFiat } from "@/lib/domain/money";
import { GLOBAL_AVG_COST_PCT, LANDED_FEE_PCT } from "./FeeRace";
import { Rows, Step } from "./Step";

type Invoice = {
  paymentHash: string;
  fiat: string;
  fiatAmount: number;
  usdAmount: number;
  rate: number;
  senderCurrency: string;
  status: string;
  mode: "live" | "demo";
  createdAt: number;
  expiresAt: number;
  paidAt: number | null;
  settledAt: number | null;
  settledSecs: number | null;
  note: string | null;
};

const at = (ms: number) => new Date(ms).toLocaleString();

export function Receipt({ paymentHash }: { paymentHash: string }) {
  const { data, error, isLoading } = useSWR<{ invoice: Invoice; fiber?: Record<string, unknown> }>(`/api/fiber/invoices/${paymentHash}`, fetcher);
  const inv = data?.invoice;

  return (
    <div className="stack" style={{ ["--gap" as string]: "1.25rem" }}>
      <Step n={1} id="rc-title" title="Receipt" hint="This page is the proof. Re-open it any time — it never charges again.">
        {isLoading ? <p className="muted">Reading the invoice…</p> : null}
        {error && !inv ? (
          <p className="notice danger" role="alert">
            {error.message} In demo mode, invoice records reset when the server restarts — the claim code still carries the public amounts.
          </p>
        ) : null}
        {inv ? (
          <>
            <p className="figure">{formatFiat(inv.fiatAmount, inv.fiat, inv.fiat === "INR" ? "en-IN" : undefined)}</p>
            <p className="small muted">
              {inv.fiatAmount} {inv.fiat} · rate {formatFiat(inv.rate, inv.fiat, inv.fiat === "INR" ? "en-IN" : undefined)} per USD
              {inv.note ? ` · “${inv.note}”` : ""}
            </p>
            <Rows
              rows={[
                ["Status", inv.status],
                ["Timeline", `Created ${at(inv.createdAt)}${inv.paidAt ? ` · Paid ${at(inv.paidAt)}` : ""}${inv.settledAt ? ` · Settled ${at(inv.settledAt)}` : ""}`],
                inv.settledSecs !== null ? ["Paid → settled", `${inv.settledSecs}s over Fiber`] : null,
                ["Landed fee", `${LANDED_FEE_PCT}% (${formatFiat(inv.usdAmount * (LANDED_FEE_PCT / 100), "USD", "en-US")})`],
                [
                  "Saved vs global-average bank fee",
                  `≈ ${formatFiat(((GLOBAL_AVG_COST_PCT - LANDED_FEE_PCT) / 100) * inv.usdAmount * inv.rate, inv.fiat, inv.fiat === "INR" ? "en-IN" : undefined)}`,
                ],
                ["Mode", inv.mode === "live" ? "Live Fiber testnet invoice" : "Demo mode (no fnn node configured)"],
                ["Payment hash", <code key="h" style={{ wordBreak: "break-all" }}>{inv.paymentHash}</code>],
                data.fiber
                  ? ["Receiver node says", <code key="f1" style={{ wordBreak: "break-all" }}>{JSON.stringify(data.fiber.receiverInvoice ?? data.fiber.receiverInvoiceError ?? "—").slice(0, 180)}</code>]
                  : null,
                data.fiber
                  ? ["Payer node says", <code key="f2" style={{ wordBreak: "break-all" }}>{JSON.stringify(data.fiber.payerPayment ?? data.fiber.payerPaymentError ?? "—").slice(0, 180)}</code>]
                  : null,
              ]}
            />
            <p className="small muted">
              Verify the node yourself: <code>curl {`"/api/fiber/node"`}</code> shows whether this deployment is in live Fiber mode.
            </p>
          </>
        ) : null}
      </Step>
    </div>
  );
}
