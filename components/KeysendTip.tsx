"use client";
import { useState } from "react";
import useSWR from "swr";
import { fetcher } from "@/lib/api-types";
import { writeJson } from "@/lib/fiber/browser";
import type { Tip } from "@/lib/fiber/keysend";
import { Step } from "./Step";
export function KeysendTip() {
  const [payerKey, setPayerKey] = useState("");
  const [amount, setAmount] = useState("2"); const [key, setKey] = useState<string | null>(null); const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [tip, setTip] = useState<Omit<Tip, "owner"> | null>(null);
  const { data, mutate } = useSWR<{ tips: Omit<Tip, "owner">[] }>("/api/fiber/keysend", fetcher, { refreshInterval: 3000 });
  async function send() { setBusy(true); setError(""); const paymentKey = key ?? crypto.randomUUID(); setKey(paymentKey); try { const result = await writeJson<{ tip: Omit<Tip, "owner"> }>("/api/fiber/keysend", { amount, key: paymentKey }, "POST", payerKey); setTip(result.tip); await mutate(); } catch (e) { setError(e instanceof Error ? e.message : "Check status before trying again."); } finally { setBusy(false); } }
  const current = data?.tips.find(item => item.id === tip?.id) ?? tip;
  return <Step n={3} id="keysend-tip" title="Tip instantly with keysend" hint="Invoice-free payment to the operator-controlled receiver node. This is not a payment to a personal wallet or bank account."><label htmlFor="tip-amt">Tip (USD-equivalent; CKB uses a test mapping)</label><input id="tip-amt" inputMode="decimal" value={amount} disabled={busy || !!current} onChange={event => setAmount(event.target.value)} /><label htmlFor="tip-payer-key">Operator access key (required for hosted live tips)</label><input id="tip-payer-key" type="password" autoComplete="off" value={payerKey} onChange={event => setPayerKey(event.target.value)} />{error && <p className="notice danger" role="alert">{error}</p>}<button className="btn wide" disabled={busy || !!current} onClick={send}>{busy ? "Sending…" : "Send keysend tip"}</button>{current && <p className="notice" role="status">{current.mode} · {current.status} · {current.asset} · routing fee {current.fee ?? "unknown"}<br /><code style={{ overflowWrap: "anywhere" }}>{current.paymentHash ?? "No payment hash confirmed; do not send again"}</code></p>}{current && ["Success", "SimulatedSuccess", "Failed"].includes(current.status) && <button className="btn secondary" onClick={() => { setTip(null); setKey(null); }}>Start another tip</button>}<ul className="venues">{data?.tips.map(item => <li key={item.id}>{item.mode} · {item.status} · {(item.amountCents / 100).toFixed(2)} USD-equivalent</li>)}</ul></Step>;
}
