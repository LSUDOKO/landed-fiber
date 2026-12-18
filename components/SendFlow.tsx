"use client";
import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CORRIDORS, getCorridor } from "@/lib/corridors";
import { formatFiat } from "@/lib/domain/money";
import { useQuote } from "./QuoteView";
import { FeeRace, LANDED_FEE_PCT } from "./FeeRace";
import { Rows, Segmented, Step } from "./Step";

type InvoicePublic = {
  paymentHash: string;
  fiat: string;
  usdAmount: number;
  fiatAmount: number;
  rate: number;
  status: string;
  mode: "live" | "demo";
  claimCode: string;
};

type Locked = { fiatAmount: number; rate: number; usdTotal: number; venue: string; expiresAt: number };

const FALLBACK_RATE: Record<string, number> = { INR: 83.5, IDR: 16_000, TRY: 34, BRL: 5.2 };
const LOCK_MINS = 15;
const STORAGE_KEY = "landed-fiber-links";

function saveLink(rec: InvoicePublic, status: string) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list: Record<string, unknown>[] = raw ? (JSON.parse(raw) as Record<string, unknown>[]) : [];
    const entry = {
      paymentHash: rec.paymentHash,
      claimCode: rec.claimCode,
      fiat: rec.fiat,
      fiatAmount: rec.fiatAmount,
      usdAmount: rec.usdAmount,
      status,
      createdAt: new Date().toISOString(),
    };
    const next = [entry, ...list.filter((l) => l.paymentHash !== rec.paymentHash)];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage is a convenience, never the source of truth */
  }
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = (await r.json().catch(() => ({}))) as { error?: string };
  if (!r.ok) throw new Error(data.error ?? `Request failed (${r.status})`);
  return data as T;
}

export function SendFlow() {
  const [mode, setMode] = useState<"send" | "exact">("send");
  const [amount, setAmount] = useState("200");
  const [exactAmount, setExactAmount] = useState("");
  const [fiat, setFiat] = useState("INR");
  const [senderCurrency, setSenderCurrency] = useState("AED");
  const [requestFrom, setRequestFrom] = useState<string | null>(null);
  const [requestReason, setRequestReason] = useState<string | null>(null);
  const [locked, setLocked] = useState<Locked | null>(null);
  const [invoice, setInvoice] = useState<InvoicePublic | null>(null);
  const [paidSecs, setPaidSecs] = useState<number | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nowTick, setNowTick] = useState(0); // ticked by interval while locked
  const payStarted = useRef<number>(0);

  // Prefill from a "request from home" link: /send?fiat=INR&exact=5000&from=Mum&reason=medicine
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- one-time URL prefill after mount */
    const q = new URLSearchParams(window.location.search);
    const f = q.get("fiat");
    if (f && getCorridor(f)) setFiat(f.toUpperCase());
    const exact = q.get("exact");
    if (exact) {
      setMode("exact");
      setExactAmount(exact);
    }
    const from = q.get("from");
    if (from) setRequestFrom(from.slice(0, 40));
    const reason = q.get("reason");
    if (reason) setRequestReason(reason.slice(0, 80));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!locked) return;
    const t = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(t);
  }, [locked]);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- unlock transition when the lock expires */
    if (locked && nowTick > locked.expiresAt) {
      setLocked(null);
      setInvoice(null);
      setError("The 15-minute rate lock expired, so nothing was charged. Lock a fresh quote to continue.");
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [locked, nowTick]);

  const corridor = getCorridor(fiat)!;
  const exactNum = Number(exactAmount.replace(",", ".")) || 0;
  const probeUsd = exactNum > 0 ? exactNum / (FALLBACK_RATE[fiat] ?? 1) : 0;

  // Probe quote (exact mode only) to learn the real rate, then the final quote at the exact USD needed.
  const probe = useQuote(fiat, mode === "exact" ? probeUsd : 0);
  const probeBest = probe.data?.quote.bestReachable ?? null;
  const exactNetUsd = mode === "exact" && probeBest && exactNum > 0 ? exactNum / probeBest.rate + (probeBest.withdrawalFee ?? 0) / probeBest.rate : null;
  const grossUsd = mode === "exact" ? (exactNetUsd ? exactNetUsd / (1 - LANDED_FEE_PCT / 100) : 0) : Number(amount.replace(",", ".")) || 0;
  const netUsd = mode === "exact" ? (exactNetUsd ?? 0) : grossUsd * (1 - LANDED_FEE_PCT / 100);
  const quote = useQuote(fiat, netUsd);
  const best = quote.data?.quote.bestReachable ?? null;
  const fmt = (v: number) => formatFiat(v, fiat, corridor.locale);

  const reset = () => {
    setLocked(null);
    setInvoice(null);
    setPaidSecs(null);
    setError(null);
  };

  const lockRate = () => {
    if (!best) return;
    const fiatAmount = mode === "exact" ? exactNum : best.withdrawalFee !== null ? best.net : best.gross;
    setLocked({
      fiatAmount,
      rate: best.rate,
      usdTotal: Math.round(grossUsd * 100) / 100,
      venue: best.venueName,
      expiresAt: Date.now() + LOCK_MINS * 60_000,
    });
    setInvoice(null);
    setPaidSecs(null);
    setError(null);
  };

  const createInvoice = async () => {
    if (!locked) return;
    setBusy("Creating your Fiber hold invoice…");
    setError(null);
    try {
      const r = await postJson<{ invoice: InvoicePublic; fiberError?: string | null }>("/api/fiber/invoices", {
        fiat,
        usdAmount: locked.usdTotal,
        fiatAmount: locked.fiatAmount,
        rate: locked.rate,
        senderCurrency,
        note: requestReason,
      });
      setInvoice(r.invoice);
      saveLink(r.invoice, "waiting");
      if (r.fiberError) setError(`Live Fiber node unreachable (${r.fiberError}). Invoice created in labelled demo mode.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create the invoice.");
    } finally {
      setBusy(null);
    }
  };

  const payInvoice = async () => {
    if (!invoice) return;
    payStarted.current = performance.now();
    setBusy("Paying over Fiber…");
    setError(null);
    try {
      const r = await postJson<{ invoice: InvoicePublic }>("/api/fiber/invoices/pay", { paymentHash: invoice.paymentHash });
      setInvoice({ ...invoice, status: r.invoice.status, mode: r.invoice.mode });
      setPaidSecs(Math.round(((performance.now() - payStarted.current) / 1000) * 10) / 10);
      saveLink({ ...invoice, status: "paid" }, "paid");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment could not be confirmed. Check status before retrying.");
    } finally {
      setBusy(null);
    }
  };

  const cancelInvoice = async () => {
    if (!invoice) return;
    setBusy("Cancelling hold invoice…");
    setError(null);
    try {
      const r = await postJson<{ invoice: InvoicePublic }>("/api/fiber/invoices/cancel", { paymentHash: invoice.paymentHash });
      setInvoice({ ...invoice, status: r.invoice.status });
      saveLink({ ...invoice, status: "refunded" }, "refunded");
      setError("Invoice cancelled before payment — nothing was charged.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not cancel.");
    } finally {
      setBusy(null);
    }
  };

  const claimLink = invoice ? `${window.location.origin}/c?code=${encodeURIComponent(invoice.claimCode)}` : "";
  const lockLeft = locked ? Math.max(0, Math.floor((locked.expiresAt - nowTick) / 1000)) : 0;
  const lockLabel = `${Math.floor(lockLeft / 60)}:${String(lockLeft % 60).padStart(2, "0")}`;

  return (
    <div className="stack" style={{ ["--gap" as string]: "1.25rem" }}>
      {requestFrom ? (
        <p className="notice" role="status">
          {requestFrom} asked for {exactAmount ? fmt(exactNum) : ""} {requestReason ? `— ${requestReason}` : ""}. The amount below already covers it, fee included.
        </p>
      ) : null}
      {error ? (
        <p className="notice danger" role="alert">
          {error}
        </p>
      ) : null}

      <Step n={1} id="send-amount" title="How much, and to whom?" hint="You send in the currency you earn in; your family receives the exact local amount, locked.">
        <Segmented
          name="send-mode"
          value={mode}
          options={[
            { value: "send", label: "You send" },
            { value: "exact", label: "They get exactly" },
          ]}
          onChange={(v) => {
            setMode(v);
            reset();
          }}
        />
        <div className="field-pair">
          <div>
            <label htmlFor="send-amt">You send ({senderCurrency})</label>
            <input
              id="send-amt"
              className="amount-input"
              inputMode="decimal"
              value={mode === "exact" ? (exactNum ? String(Math.round(grossUsd * 100) / 100) : "") : amount}
              placeholder={mode === "exact" ? "Worked out for you" : "200"}
              readOnly={mode === "exact"}
              onChange={(e) => {
                setAmount(e.target.value);
                reset();
              }}
            />
          </div>
          <div>
            <label htmlFor="send-fiat">They receive in</label>
            <select
              id="send-fiat"
              value={fiat}
              onChange={(e) => {
                setFiat(e.target.value);
                const c = getCorridor(e.target.value)!;
                setSenderCurrency(c.senders[0] ?? "USD");
                reset();
              }}
            >
              {CORRIDORS.map((c) => (
                <option key={c.fiat} value={c.fiat}>
                  {c.flag} {c.country} ({c.fiat})
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="field-pair">
          <div>
            <label htmlFor="send-exact">They get exactly</label>
            <input
              id="send-exact"
              className="amount-input"
              inputMode="decimal"
              value={exactAmount}
              placeholder={mode === "exact" ? "5000" : "Switch to “They get exactly”"}
              disabled={mode !== "exact"}
              onChange={(e) => {
                setExactAmount(e.target.value);
                reset();
              }}
            />
          </div>
          <div>
            <label htmlFor="send-from-ccy">You earn in</label>
            <select id="send-from-ccy" value={senderCurrency} onChange={(e) => setSenderCurrency(e.target.value)}>
              {corridor.senders.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
              <option value="USD">USD</option>
            </select>
          </div>
        </div>
        {quote.error && !quote.data ? <p className="notice danger">{quote.error.message}</p> : null}
        {best ? (
          <Rows
            rows={[
              [`Rate at ${best.venueName} (live)`, `${fmt(best.rate)} per USD`],
              [`Landed fee (${LANDED_FEE_PCT}%)`, `${formatFiat(grossUsd * (LANDED_FEE_PCT / 100), "USD", "en-US")} — printed, final`],
              [
                "They get",
                mode === "exact" ? fmt(exactNum) : fmt(best.withdrawalFee !== null ? best.net : best.gross),
                "total",
              ],
            ]}
          />
        ) : null}
        <FeeRace fiat={fiat} locale={corridor.locale} usdAmount={grossUsd} rate={best?.rate ?? FALLBACK_RATE[fiat] ?? 1} />
      </Step>

      <Step n={2} id="send-lock" title="Lock the rate, then fund it over Fiber" hint="Locking freezes the price for 15 minutes in a hold invoice. Funds stay locked until your family claims — or expire back to you.">
        {!locked ? (
          <button type="button" className="btn wide" disabled={!best || busy !== null} onClick={lockRate}>
            Lock this rate for {LOCK_MINS} minutes
          </button>
        ) : (
          <>
            <p className="notice ok small" role="status">
              Rate locked: <strong>{fmt(locked.fiatAmount)}</strong> at {locked.venue} · expires in {lockLabel}
            </p>
            {!invoice ? (
              <button type="button" className="btn wide" disabled={busy !== null} onClick={createInvoice}>
                {busy ?? "Create Fiber hold invoice"}
              </button>
            ) : (
              <>
                <Rows
                  rows={[
                    ["Hold invoice", <code key="h">{invoice.paymentHash.slice(0, 12)}…</code>],
                    ["Mode", invoice.mode === "live" ? "Live Fiber testnet (real fnn invoice)" : "Demo mode (run fnn + FIBER_RPC_URL for live)"],
                    ["Status", invoice.status],
                  ]}
                />
                {invoice.status === "held" ? (
                  <>
                    <button type="button" className="btn wide" disabled={busy !== null} onClick={payInvoice}>
                      {busy ?? `Pay ${formatFiat(locked.usdTotal, "USD", "en-US")} over Fiber`}
                    </button>
                    <button type="button" className="btn secondary wide" disabled={busy !== null} onClick={cancelInvoice}>
                      Cancel invoice (nothing charged yet)
                    </button>
                  </>
                ) : (
                  <p className="notice ok small" role="status">
                    Paid over Fiber{paidSecs !== null ? ` in ${paidSecs}s` : ""}. Now send the claim link below — the money unlocks only when they claim.
                  </p>
                )}
              </>
            )}
          </>
        )}
      </Step>

      {invoice && invoice.status !== "held" ? (
        <Step n={3} id="send-share" title="Send the claim link like a message" hint="No wallet, no app, no fees for them to prepay. Paste it into WhatsApp.">
          <p className="small muted">Claim link (contains the one-time claim code):</p>
          <p className="small" style={{ wordBreak: "break-all" }}>
            <a href={claimLink}>{claimLink}</a>
          </p>
          <div className="row">
            <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(`I sent you ${fmt(locked?.fiatAmount ?? invoice.fiatAmount)} — claim it here, no wallet needed: ${claimLink}`)}`} target="_blank" rel="noreferrer">
              Share on WhatsApp
            </a>
            <a className="btn secondary" href={`/r/${invoice.paymentHash}`}>
              View receipt
            </a>
          </div>
          <div className="qr">
            <QRCodeSVG value={claimLink} size={160} />
          </div>
          <p className="small muted">
            Receipt: <a href={`/r/${invoice.paymentHash}`}>/r/{invoice.paymentHash.slice(0, 16)}…</a> — anyone with this link can re-open it; paying again is impossible.
          </p>
        </Step>
      ) : null}
    </div>
  );
}
