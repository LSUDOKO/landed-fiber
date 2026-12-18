"use client";
import { useState } from "react";
import { useAlertData } from "@/lib/alerts";
import { writeJson } from "@/lib/fiber/browser";
import { formatFiat } from "@/lib/domain/money";
export function RateAlertPanel({ fiat, locale, bestRate, venue }: { fiat: string; locale: string; bestRate: number; venue: string }) {
  const { data, mutate, error: loadError } = useAlertData();
  const [input, setInput] = useState(""); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const suggested = Math.ceil(bestRate * 1.005); const target = input ? Number(input) : suggested;
  const fmt = (value: number) => formatFiat(value, fiat, locale);
  async function action(url: string, value: unknown, method = "POST") { setBusy(true); setError(""); try { await writeJson(url, value, method); await mutate(); } catch (e) { setError(e instanceof Error ? e.message : "Alert action failed."); } finally { setBusy(false); } }
  return <section className="panel stack" aria-labelledby="alert"><h2 id="alert">Get told when the rate improves</h2><p className="small muted">Indicative rate: {fmt(bestRate)} per dollar at {venue}.</p><label htmlFor="alert-target">Tell me when one dollar gets at least</label><input id="alert-target" inputMode="decimal" value={input} placeholder={String(suggested)} onChange={event => setInput(event.target.value)} />{(error || loadError) && <p className="notice danger" role="alert">{error || loadError?.message}</p>}<button className="btn secondary wide" disabled={busy || !Number.isFinite(target) || target <= 0} onClick={() => action("/api/alerts", { fiat, target })}>Set persistent rate alert</button><ul className="alerts">{data?.alerts.filter(alert => alert.fiat === fiat).map(alert => <li key={alert.id} className="row small"><span>{fmt(alert.target)} per dollar · {alert.hit ? `Reached ${fmt(alert.hit.rate)} at ${alert.hit.venue}` : "Waiting"}</span><button className="linkish" disabled={busy} onClick={() => action("/api/alerts", { id: alert.id }, "DELETE")}>Remove</button></li>)}</ul><p className="small muted">Alerts are stored on the server. {data?.scheduled ? "A cron credential is configured; the operator must schedule the protected check endpoint for background delivery." : "Background scheduling is not configured; checks run while the application is open or when you check manually."} Hits remain in your inbox; external webhook delivery is optional.</p><button className="linkish" disabled={busy} onClick={() => action("/api/alerts/poll", {})}>Check alerts now</button></section>;
}
