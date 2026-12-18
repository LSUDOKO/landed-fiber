"use client";
import { useState } from "react";
import { formatFiat } from "@/lib/domain/money";
import { Step } from "./Step";

type Result = { paymentHash: string; status: string; fee: string; mode: "live" | "demo"; secs: number; note?: string };

/** Instant invoice-free tip via Fiber keysend to the receiver node. */
export function KeysendTip() {
  const [amount, setAmount] = useState("2");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  const send = async () => {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const r = await fetch("/api/fiber/keysend", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ amountUsd: Number(amount.replace(",", ".")) || 0 }),
      });
      const data = (await r.json().catch(() => ({}))) as Result & { error?: string; detail?: string };
      if (!r.ok) throw new Error(data.error ?? "Keysend failed.");
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Keysend failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Step n={3} id="keysend-tip" title="Or tip instantly — keysend, no invoice" hint="Fiber keysend pays a node pubkey directly: no invoice, no claim step. In production this is the family's node; here it is the Landed receiver node.">
      <div className="field-pair">
        <div>
          <label htmlFor="tip-amt">Tip (USD value)</label>
          <input id="tip-amt" className="amount-input" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </div>
      </div>
      {error ? (
        <p className="notice danger" role="alert">
          {error}
        </p>
      ) : null}
      <button type="button" className="btn wide" disabled={busy} onClick={send}>
        {busy ? "Sending keysend…" : `Send ${formatFiat(Number(amount) || 0, "USD", "en-US")} tip over Fiber`}
      </button>
      {result ? (
        <p className="notice ok small" role="status">
          {result.mode === "live" ? "Keysend settled on Fiber testnet" : "Demo keysend (simulated)"} — status {result.status}, fee {result.fee}, {result.secs}s
          <br />
          <code style={{ wordBreak: "break-all" }}>{result.paymentHash}</code>
          {result.note ? <><br />{result.note}</> : null}
        </p>
      ) : null}
    </Step>
  );
}
