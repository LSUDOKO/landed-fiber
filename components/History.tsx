"use client";
import useSWR from "swr";
import Link from "next/link";
import { fetcher } from "@/lib/api-types";
import { formatFiat } from "@/lib/domain/money";
import type { BrowserInvoice } from "@/lib/fiber/browser";
import { Step } from "./Step";
export function History() {
  const { data, error, isLoading } = useSWR<{ invoices: BrowserInvoice[] }>("/api/fiber/history", fetcher, { refreshInterval: 5000 });
  return <Step n={1} id="history" title="Your persistent transfer history" hint="Records survive server restarts. Access belongs to this browser's signed sender session; clearing cookies loses access, not the records.">
    {isLoading && <p>Loading history…</p>}{error && <p className="notice danger" role="alert">{error.message}</p>}
    {data?.invoices.length === 0 && <p>No transfers in this sender session yet.</p>}
    <ul className="venues">{data?.invoices.map(invoice => <li key={invoice.paymentHash}><span><strong>{formatFiat(invoice.fiatAmount, invoice.fiat)}</strong><span className="tag">{invoice.status}</span></span><span className="meta">{new Date(invoice.createdAt).toLocaleString()} · {invoice.mode} · <Link href={`/r/${invoice.paymentHash}`}>receipt</Link>{invoice.claimCode && ["paid", "settled", "settling"].includes(invoice.status) && <> · <Link href={`/c?code=${encodeURIComponent(invoice.claimCode)}`}>private claim link</Link></>}</span></li>)}</ul><Link className="btn" href="/send">Start a transfer</Link>
  </Step>;
}
