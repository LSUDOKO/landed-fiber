"use client";
import useSWR from "swr";
import { fetcher } from "@/lib/api-types";
import { formatFiat } from "@/lib/domain/money";
import type { BrowserInvoice } from "@/lib/fiber/browser";
import { Rows, Step } from "./Step";
export function Receipt({ paymentHash }: { paymentHash: string }) {
  const { data, error, isLoading } = useSWR<{ invoice: BrowserInvoice }>(`/api/fiber/invoices/${paymentHash}`, fetcher, { refreshInterval: 3000 });
  const invoice = data?.invoice;
  return <Step n={1} id="receipt" title="Persistent transfer receipt" hint="Status is reconciled against the node; refreshing this page never sends a payment.">
    {isLoading && <p>Reading invoice…</p>}{error && <p className="notice danger" role="alert">{error.message}</p>}
    {invoice && <><p className="figure">{formatFiat(invoice.fiatAmount, invoice.fiat)}</p><p className="notice small">Indicative fiat value only. No exchange trade or bank payout is executed. {invoice.asset === "CKB" ? "1 USD = 1 CKB is a test mapping, not a market conversion." : "Configured token amounts assume a USD peg; no redemption is guaranteed."}</p>
      <Rows rows={[["Status", invoice.status], ["Mode", invoice.mode === "live" ? "Live Fiber testnet" : "Simulated demo; no funds moved"], ["Settlement asset", `${invoice.asset} · ${invoice.assetAmount} base units`], ["Quoted fee", `$${(invoice.feeCents / 100).toFixed(2)} (accounting allocation, not a separate on-chain fee)`], ["Node routing fee", invoice.fee ?? "Not observed"], ["Receiver evidence", invoice.receiverStatus ?? "Unavailable"], ["Payer evidence", invoice.payerStatus ?? "Unavailable / external wallet"], ["Unpaid invoice expiry", new Date(invoice.expiresAt).toLocaleString()], ["Held-payment timeout", invoice.paymentDeadline ? new Date(invoice.paymentDeadline).toLocaleString() : "Not observed — refund timing unknown"], ["Paid → settled", invoice.settledSecs === null ? "Not confirmed" : `${invoice.settledSecs.toFixed(2)}s`], ["Payment hash", <code key="hash" style={{ overflowWrap: "anywhere" }}>{invoice.paymentHash}</code>]]} />
      <h3>Recorded timeline</h3><ol>{invoice.events.map((event, index) => <li key={`${event.at}-${index}`}>{event.status} · {new Date(event.at).toLocaleString()}</li>)}</ol><a href="/node">Check node and storage readiness</a>
    </>}
  </Step>;
}
