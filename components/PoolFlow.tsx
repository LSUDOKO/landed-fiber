"use client";
import { useEffect, useState } from "react";
import useSWR from "swr";
import { QRCodeSVG } from "qrcode.react";
import { CORRIDORS } from "@/lib/corridors";
import { fetcher } from "@/lib/api-types";
import { formatFiat } from "@/lib/domain/money";
import { writeJson, type BrowserInvoice } from "@/lib/fiber/browser";
import { Step } from "./Step";
type PoolView = { id: string; title: string; fiat: string; target: number; status: string; total: number; isOwner: boolean; claimCode: string | null; items: { paymentHash: string; name: string; fiatAmount: number; status: string; mode: string; mine: boolean }[] };
export function PoolFlow() {
  const [id, setId] = useState(""); const [code, setCode] = useState("");
  const [title, setTitle] = useState("School fees"); const [fiat, setFiat] = useState("INR"); const [target, setTarget] = useState("30000");
  const [name, setName] = useState(""); const [amount, setAmount] = useState("40");
  const [payerKey, setPayerKey] = useState("");
  const [invoice, setInvoice] = useState<BrowserInvoice | null>(null); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const { data, error: loadError, mutate } = useSWR<{ pool: PoolView }>(id ? `/api/fiber/pools?id=${id}` : null, fetcher, { refreshInterval: 3000 });
  const pool = data?.pool;
  const { data: invoiceData } = useSWR<{ invoice: BrowserInvoice }>(invoice ? `/api/fiber/invoices/${invoice.paymentHash}` : null, fetcher, { refreshInterval: 2000 });
  const current = invoiceData?.invoice ?? invoice;
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- shared pool URL onboarding */
    const params = new URLSearchParams(window.location.search); setId(params.get("id") ?? ""); setCode(params.get("claim") ?? "");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);
  async function perform(action: () => Promise<void>) { setBusy(true); setError(""); try { await action(); await mutate(); } catch (e) { setError(e instanceof Error ? e.message : "Pool action failed."); } finally { setBusy(false); } }
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const shared = pool ? `${origin}/pool?id=${pool.id}` : "";
  const recipient = pool?.claimCode ? `${shared}&claim=${pool.claimCode}` : "";
  return <div className="stack"><p className="notice small">Each contributor funds a distinct Fiber hold invoice. Settlement is coordinated by the application, not protocol-atomic; partial settlement remains visible and retryable. Fiat totals are indicative; no bank payout is executed.</p>{(error || loadError) && <p className="notice danger" role="alert">{error || loadError.message}</p>}
    <Step n={1} id="pool-goal" title={pool?.title ?? "One goal, the whole family"} hint="Share the pool URL across browsers. Only received payments count toward the goal.">
      {!id && <><label htmlFor="pool-title">Goal</label><input id="pool-title" value={title} maxLength={80} onChange={event => setTitle(event.target.value)} /><div className="field-pair"><div><label htmlFor="pool-fiat">Currency</label><select id="pool-fiat" value={fiat} onChange={event => setFiat(event.target.value)}>{CORRIDORS.map(item => <option key={item.fiat}>{item.fiat}</option>)}</select></div><div><label htmlFor="pool-target">Target ({fiat})</label><input id="pool-target" inputMode="decimal" value={target} onChange={event => setTarget(event.target.value)} /></div></div><button className="btn wide" disabled={busy} onClick={() => perform(async () => { const result = await writeJson<{ pool: PoolView }>("/api/fiber/pools", { title, fiat, target: Number(target) }); setId(result.pool.id); window.history.replaceState(null, "", `/pool?id=${result.pool.id}`); })}>Create shareable pool</button></>}
      {id && !pool && <p>Loading shared pool…</p>}
      {pool && <><p role="status">{formatFiat(pool.total, pool.fiat)} funded of {formatFiat(pool.target, pool.fiat)} · {pool.status}</p><p className="small" style={{ overflowWrap: "anywhere" }}><a href={shared}>{shared}</a></p><button className="btn secondary" onClick={() => perform(async () => { await navigator.clipboard.writeText(shared); })}>Copy contributor link</button><ul className="venues">{pool.items.map(item => <li key={item.paymentHash}><span><strong>{item.name}</strong> · {formatFiat(item.fiatAmount, pool.fiat)} · {item.status} · {item.mode}</span><span className="meta"><a href={`/r/${item.paymentHash}`}>Receipt</a>{item.mine && <button className="linkish" onClick={() => perform(async () => { const result = await fetcher<{ invoice: BrowserInvoice }>(`/api/fiber/invoices/${item.paymentHash}`); setInvoice(result.invoice); })}>Open my contribution</button>}</span></li>)}</ul></>}
    </Step>
    {pool?.status === "open" && <Step n={2} id="pool-contribute" title="Fund your contribution" hint="Create an owned contribution invoice, then pay it with a Fiber wallet or an authorized operator test node."><div className="field-pair"><div><label htmlFor="pool-name">Name</label><input id="pool-name" value={name} maxLength={40} onChange={event => setName(event.target.value)} /></div><div><label htmlFor="pool-usd">Contribution (USD-equivalent)</label><input id="pool-usd" inputMode="decimal" value={amount} onChange={event => setAmount(event.target.value)} /></div></div><button className="btn wide" disabled={busy} onClick={() => perform(async () => { const quote = await writeJson<{ quote: { id: string } }>("/api/fiber/quotes", { fiat: pool.fiat, senderCurrency: "USD", amount }); const result = await writeJson<{ invoice: BrowserInvoice }>("/api/fiber/pools/contribute", { poolId: id, quoteId: quote.quote.id, name: name.trim() || "Family" }); setInvoice(result.invoice); })}>Create contribution invoice</button></Step>}
    {current && <section className="panel stack"><h3>Your contribution: {current.status}</h3>{current.invoice && <><textarea aria-label="Contribution wallet invoice" readOnly rows={3} value={current.invoice} /><div className="qr"><QRCodeSVG value={current.invoice} size={160} /></div></>}{current.status === "created" && <>{current.mode === "live" && <><label htmlFor="pool-payer-key">Operator access key (optional; wallet payment needs no key)</label><input id="pool-payer-key" type="password" autoComplete="off" value={payerKey} onChange={event => setPayerKey(event.target.value)} /></>}<button className="btn" disabled={busy} onClick={() => perform(async () => { const result = await writeJson<{ invoice: BrowserInvoice }>("/api/fiber/invoices/pay", { paymentHash: current.paymentHash }, "POST", payerKey); setInvoice(result.invoice); })}>{current.mode === "demo" ? "Simulate contribution payment" : "Pay with authorized operator node"}</button><button className="btn secondary" disabled={busy} onClick={() => perform(async () => { const result = await writeJson<{ invoice: BrowserInvoice }>("/api/fiber/invoices/cancel", { paymentHash: current.paymentHash }); setInvoice(result.invoice); })}>Cancel unpaid contribution</button></>}<a href={`/r/${current.paymentHash}`}>View receipt</a></section>}
    {pool && <Step n={3} id="pool-settle" title="Recipient settlement" hint="The target must be funded and pending contributions finished or cancelled. A secret recipient link authorizes releasing the holds.">{recipient && <p className="small" style={{ overflowWrap: "anywhere" }}>Private recipient link: <a href={recipient}>{recipient}</a></p>}{(code || pool.claimCode) && <button className="btn wide" disabled={busy || pool.total < pool.target || pool.status === "settled"} onClick={() => perform(async () => { await writeJson("/api/fiber/pools/claim", { id, code: code || pool.claimCode }); })}>{pool.status === "settled" ? "Pool settled" : "Claim funded pool"}</button>}{pool.status === "settling" && <p className="notice">Settlement is pending or partial. Use the same recipient link to continue; already settled contributions will not pay again.</p>}</Step>}
  </div>;
}
