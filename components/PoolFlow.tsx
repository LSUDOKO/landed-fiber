"use client";
import { useMemo, useState } from "react";
import { CORRIDORS } from "@/lib/corridors";
import { formatFiat } from "@/lib/domain/money";
import { Step } from "./Step";

type Item = { name: string; usd: number; rate: number; at: string };
type Pool = { title: string; fiat: string; target: number; items: Item[] };
type InvoicePublic = { paymentHash: string; claimCode: string; mode: "live" | "demo" };

const KEY = "landed-fiber-pool";
const FALLBACK_RATE: Record<string, number> = { INR: 83.5, IDR: 16_000, TRY: 34, BRL: 5.2 };

function load(): Pool {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Pool;
  } catch {
    /* fall through to defaults */
  }
  return { title: "School fees for the kids", fiat: "INR", target: 30000, items: [] };
}

export function PoolFlow() {
  const [pool, setPool] = useState<Pool>(load);
  const [name, setName] = useState("");
  const [usd, setUsd] = useState("40");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [invoice, setInvoice] = useState<InvoicePublic | null>(null);

  const save = (p: Pool) => {
    setPool(p);
    try {
      localStorage.setItem(KEY, JSON.stringify(p));
    } catch {
      /* device-only demo ledger */
    }
  };

  const corridor = CORRIDORS.find((c) => c.fiat === pool.fiat)!;
  const fmt = (v: number) => formatFiat(v, pool.fiat, corridor.locale);
  const { totalUsd, totalFiat, pct } = useMemo(() => {
    const totalUsd = pool.items.reduce((s, i) => s + i.usd, 0);
    const totalFiat = pool.items.reduce((s, i) => s + i.usd * i.rate, 0);
    const pct = pool.target > 0 ? Math.min(100, Math.round((totalFiat / pool.target) * 100)) : 0;
    return { totalUsd, totalFiat, pct };
  }, [pool]);

  const add = () => {
    const n = Number(usd.replace(",", ".")) || 0;
    if (!(n > 0)) return;
    save({
      ...pool,
      items: [...pool.items, { name: name.trim() || "Family", usd: n, rate: FALLBACK_RATE[pool.fiat] ?? 1, at: new Date().toISOString() }],
    });
    setInvoice(null);
    setError(null);
  };

  const settle = async () => {
    setBusy(true);
    setError(null);
    try {
      const avgRate = totalUsd > 0 ? totalFiat / totalUsd : FALLBACK_RATE[pool.fiat] ?? 1;
      const r = await fetch("/api/fiber/invoices", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          fiat: pool.fiat,
          usdAmount: Math.round(totalUsd * 100) / 100,
          fiatAmount: pool.target,
          rate: avgRate,
          senderCurrency: "USD",
          note: pool.title,
          kind: "pool",
        }),
      });
      const data = (await r.json().catch(() => ({}))) as { invoice?: InvoicePublic; error?: string };
      if (!r.ok || !data.invoice) throw new Error(data.error ?? "Could not create the pool invoice.");
      setInvoice(data.invoice);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create the pool invoice.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack" style={{ ["--gap" as string]: "1.25rem" }}>
      <Step n={1} id="pool-goal" title="One goal, the whole family" hint="Siblings abroad chip into one hold invoice. It settles to your family only when the goal is full — nobody's slice lands alone.">
        <div className="field-pair">
          <div>
            <label htmlFor="pool-title">Goal</label>
            <input id="pool-title" value={pool.title} onChange={(e) => save({ ...pool, title: e.target.value })} />
          </div>
          <div>
            <label htmlFor="pool-fiat">Currency</label>
            <select id="pool-fiat" value={pool.fiat} onChange={(e) => save({ ...pool, fiat: e.target.value, items: [] })}>
              {CORRIDORS.map((c) => (
                <option key={c.fiat} value={c.fiat}>
                  {c.flag} {c.country} ({c.fiat})
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="pool-target">Target ({pool.fiat})</label>
          <input id="pool-target" className="amount-input" inputMode="decimal" value={pool.target || ""} onChange={(e) => save({ ...pool, target: Number(e.target.value.replace(",", ".")) || 0 })} />
        </div>
        <div className="meter" aria-hidden="true">
          <span style={{ left: `${pct}%` }} />
        </div>
        <p className="small muted" role="status">
          {fmt(totalFiat)} of {fmt(pool.target)} · {pct}% · {pool.items.length} contribution{pool.items.length === 1 ? "" : "s"}
        </p>
      </Step>

      <Step n={2} id="pool-add" title="Add a contribution" hint="Demo ledger on this device: in production each contributor pays their slice into the same Fiber hold invoice.">
        <div className="field-pair">
          <div>
            <label htmlFor="pool-name">Name</label>
            <input id="pool-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ravi (Dubai)" />
          </div>
          <div>
            <label htmlFor="pool-usd">Amount (USD value)</label>
            <input id="pool-usd" className="amount-input" inputMode="decimal" value={usd} onChange={(e) => setUsd(e.target.value)} />
          </div>
        </div>
        <button type="button" className="btn wide" onClick={add}>
          Add contribution
        </button>
        {pool.items.length ? (
          <ul className="venues">
            {pool.items.map((i, idx) => (
              <li key={idx}>
                <span>
                  <strong>{i.name}</strong>
                </span>
                <span className="amt">{formatFiat(i.usd, "USD", "en-US")}</span>
                <span className="meta">≈ {fmt(i.usd * i.rate)}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </Step>

      <Step n={3} id="pool-settle" title="Settle the goal" hint="When the pool is full, one Fiber hold invoice carries the whole amount to your family.">
        {error ? (
          <p className="notice danger" role="alert">
            {error}
          </p>
        ) : null}
        {!invoice ? (
          <button type="button" className="btn wide" disabled={pct < 100 || busy} onClick={settle}>
            {busy ? "Creating pool invoice…" : pct < 100 ? `Pool is ${pct}% full — add the rest to settle` : "Pool full — create the hold invoice"}
          </button>
        ) : (
          <>
            <p className="notice ok small" role="status">
              Pool invoice created ({invoice.mode === "live" ? "live Fiber testnet" : "demo mode"}). Send this claim link to{" "}
              {pool.title ? `whoever receives “${pool.title}”` : "your family"}:
            </p>
            <p className="small" style={{ wordBreak: "break-all" }}>
              <a href={`/c?code=${encodeURIComponent(invoice.claimCode)}`}>/c?code={invoice.claimCode.slice(0, 24)}…</a>
            </p>
            <a className="btn secondary" href={`/r/${invoice.paymentHash}`}>
              View receipt
            </a>
          </>
        )}
      </Step>
    </div>
  );
}
