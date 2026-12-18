"use client";
import { useEffect, useState } from "react";
import useSWR from "swr";
import { QRCodeSVG } from "qrcode.react";
import { CORRIDORS, getCorridor } from "@/lib/corridors";
import { formatFiat } from "@/lib/domain/money";
import { fetcher } from "@/lib/api-types";
import { writeJson, type BrowserInvoice } from "@/lib/fiber/browser";
import type { LockedQuote } from "@/lib/quotes";
import { FeeRace } from "./FeeRace";
import { Rows, Segmented, Step } from "./Step";
export function SendFlow() {
  const [mode, setMode] = useState<"send" | "exact">("send");
  const [amount, setAmount] = useState("200");
  const [exact, setExact] = useState("");
  const [fiat, setFiat] = useState("INR");
  const [sender, setSender] = useState("AED");
  const [note, setNote] = useState("");
  const [from, setFrom] = useState("");
  const [quote, setQuote] = useState<LockedQuote | null>(null);
  const [invoice, setInvoice] = useState<BrowserInvoice | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [payerKey, setPayerKey] = useState("");
  const [now, setNow] = useState<number | null>(null);
  const { data } = useSWR<{ invoice: BrowserInvoice }>(invoice ? `/api/fiber/invoices/${invoice.paymentHash}` : null, fetcher, { refreshInterval: 2000 });
  const current = data?.invoice ?? invoice;
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const currency = params.get("fiat");
    const target = params.get("exact");
    /* eslint-disable react-hooks/set-state-in-effect -- URL-prefilled request onboarding */
    if (currency && getCorridor(currency)) { setFiat(currency.toUpperCase()); setSender(getCorridor(currency)!.senders[0]); }
    if (target && Number(target.replace(",", ".")) > 0) { setMode("exact"); setExact(target); }
    setFrom((params.get("from") ?? "").slice(0, 40));
    setNote((params.get("reason") ?? "").slice(0, 160));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const corridor = getCorridor(fiat)!;
  const fmt = (value: number) => formatFiat(value, fiat, corridor.locale);
  const change = (action: () => void) => { action(); setQuote(null); setError(""); };
  async function perform(action: () => Promise<void>) { setBusy(true); setError(""); try { await action(); } catch (e) { setError(e instanceof Error ? e.message : "Action failed. Check status."); } finally { setBusy(false); } }
  const left = quote ? Math.max(0, Math.ceil((quote.expiresAt - (now ?? quote.expiresAt - 900000)) / 1000)) : 0;
  const shareable = current && ["paid", "settling", "settled"].includes(current.status) && current.claimCode;
  const link = shareable && typeof window !== "undefined" ? `${window.location.origin}/c?code=${encodeURIComponent(current.claimCode!)}` : "";
  return <div className="stack">
    {from && <p className="notice">{from} requested {exact} {fiat}{note ? ` for ${note}` : ""}.</p>}
    <p className="notice small">Testnet prototype. Fiat figures are indicative, not a guaranteed exchange or bank payout. CKB uses a disclosed 1 USD = 1 CKB test mapping; the operator controls the receiving node.</p>
    {error && <p className="notice danger" role="alert">{error}</p>}
    <Step n={1} id="send-amount" title="How much, and to whom?" hint="Your sender currency is converted before calculating the Fiber amount. Exact targets round upward after the quoted fee.">
      {!current && <Segmented name="send-mode" value={mode} options={[{ value: "send", label: "You send" }, { value: "exact", label: "They get exactly" }]} onChange={value => change(() => setMode(value))} />}
      <div className="field-pair"><div><label htmlFor="send-amt">You send ({sender})</label><input id="send-amt" inputMode="decimal" className="amount-input" disabled={busy || !!current || mode === "exact"} value={mode === "exact" ? quote?.senderAmount.toFixed(2) ?? "" : amount} onChange={event => change(() => setAmount(event.target.value))} placeholder={mode === "exact" ? "Calculated with quote" : "200"} /></div><div><label htmlFor="send-fiat">They receive in</label><select id="send-fiat" disabled={busy || !!current} value={fiat} onChange={event => change(() => { setFiat(event.target.value); setSender(getCorridor(event.target.value)!.senders[0]); })}>{CORRIDORS.map(item => <option key={item.fiat} value={item.fiat}>{item.country} ({item.fiat})</option>)}</select></div></div>
      <div className="field-pair"><div><label htmlFor="send-exact">They get exactly (indicative {fiat})</label><input id="send-exact" inputMode="decimal" className="amount-input" disabled={busy || !!current || mode !== "exact"} value={exact} onChange={event => change(() => setExact(event.target.value))} placeholder="5000" /></div><div><label htmlFor="send-from-ccy">You earn in</label><select id="send-from-ccy" disabled={busy || !!current} value={sender} onChange={event => change(() => setSender(event.target.value))}>{[...new Set([...corridor.senders, "USD"])].map(currency => <option key={currency}>{currency}</option>)}</select></div></div>
      {!current && <button className="btn wide" disabled={busy} onClick={() => perform(async () => { const result = await writeJson<{ quote: LockedQuote }>("/api/fiber/quotes", { fiat, senderCurrency: sender, ...(mode === "exact" ? { exact: Number(exact.replace(",", ".")) } : { amount }) }); setQuote(result.quote); setNow(Date.now()); })}>{busy ? "Requesting quote…" : "Reserve indicative quote for 15 minutes"}</button>}
      {quote && <Rows rows={[["Indicative recipient amount", fmt(quote.fiatAmount)], ["Sender cost", formatFiat(quote.senderAmount, quote.senderCurrency)], ["Fiber USD-equivalent", `$${(quote.usdCents / 100).toFixed(2)}`], ["Quoted 0.75% fee (rounded up)", `$${(quote.feeCents / 100).toFixed(2)}`], ["Market reference", quote.venue], ["Withdrawal fees", quote.withdrawalFeeKnown ? "Known fee included in estimate" : "Unknown; not included"]]} />}
    </Step>
    {quote && <FeeRace fiat={fiat} locale={corridor.locale} usdAmount={quote.usdCents / 100} rate={quote.rate} quotedFeeCents={quote.feeCents} />}
    {quote && <Step n={2} id="send-fund" title="Fund the Fiber hold invoice" hint="The quote reservation and unpaid invoice expiry are different from the node-observed held-payment timeout.">
      {!current ? <><p role="status">Quote reservation: {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</p><button className="btn wide" disabled={busy || left === 0} onClick={() => perform(async () => { const result = await writeJson<{ invoice: BrowserInvoice }>("/api/fiber/invoices", { quoteId: quote.id, note }); setInvoice(result.invoice); })}>{left === 0 ? "Quote expired — request another" : "Create Fiber hold invoice"}</button></> : <>
        <Rows rows={[["Mode", current.mode === "live" ? "Live Fiber testnet" : "Simulated demo — no funds moved"], ["Status", current.status], ["Settlement asset", `${current.asset} · ${current.assetAmount} base units`], ["Hold timeout", current.paymentDeadline ? new Date(current.paymentDeadline).toLocaleString() : "Not yet observed; do not assume a 15-minute refund"]]} />
        {current.status === "created" && <>{current.mode === "live" && <><label htmlFor="operator-key">Operator access key (optional; wallet payment needs no key)</label><input id="operator-key" type="password" autoComplete="off" value={payerKey} onChange={event => setPayerKey(event.target.value)} /></>}<button className="btn wide" disabled={busy} onClick={() => perform(async () => { const result = await writeJson<{ invoice: BrowserInvoice }>("/api/fiber/invoices/pay", { paymentHash: current.paymentHash }, "POST", payerKey); setInvoice(result.invoice); })}>{busy ? "Checking payment…" : current.mode === "demo" ? "Simulate payment" : "Pay with authorized operator test node"}</button><button className="btn secondary wide" disabled={busy} onClick={() => perform(async () => { const result = await writeJson<{ invoice: BrowserInvoice }>("/api/fiber/invoices/cancel", { paymentHash: current.paymentHash }); setInvoice(result.invoice); })}>Cancel unpaid invoice</button></>}
        {current.status === "created" && current.invoice && <><label htmlFor="fiber-wallet-invoice">Pay this invoice with your own Fiber wallet</label><textarea id="fiber-wallet-invoice" readOnly rows={3} value={current.invoice} /><button className="btn secondary" onClick={() => perform(async () => { await navigator.clipboard.writeText(current.invoice!); })}>Copy wallet invoice</button><div className="qr"><QRCodeSVG value={current.invoice} size={160} /></div><p className="small muted">Payment is detected automatically. Do not pay both ways.</p></>}
        {["submitting", "cancelling", "settling", "refund_pending"].includes(current.status) && <p className="notice" role="status">Waiting for node confirmation. Do not submit a second payment.</p>}
        <a href={`/r/${current.paymentHash}`}>View persistent receipt</a>
        {["settled", "cancelled", "expired", "refunded", "failed"].includes(current.status) && <button className="btn secondary" onClick={() => { setInvoice(null); setQuote(null); setError(""); }}>Start another transfer</button>}
      </>}
    </Step>}
    {shareable && <Step n={3} id="send-share" title="Share the private claim link" hint="Anyone with this link can release the hold to the operator receiver node. No bank transfer is executed."><p className="small" style={{ overflowWrap: "anywhere" }}><a href={link}>{link}</a></p><div className="row"><a className="btn" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`Fiber testnet claim, indicative ${fmt(current.fiatAmount)}: ${link}`)}`}>Share on WhatsApp</a><button className="btn secondary" onClick={() => perform(async () => { await navigator.clipboard.writeText(link); })}>Copy claim link</button></div><div className="qr"><QRCodeSVG value={link} size={160} /></div></Step>}
  </div>;
}
