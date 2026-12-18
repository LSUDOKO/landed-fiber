import "server-only";
import { changeRecord, insertRecord, listRecords, readRecord, readyDatabase } from "./database";
import { ApiError, requireOwner } from "./api";
import { capability } from "./security";
import { loadQuote } from "./quotes";
export type Alert = { id: string; owner: string; status: "waiting" | "hit" | "removed"; fiat: string; target: number; createdAt: number; hit: { rate: number; venue: string; at: number } | null; delivered: boolean; checkedAt: number | null; deliveryAttemptAt: number | null };
export const createAlert = (owner: string, fiat: string, target: number) => insertRecord<Alert>("alert", { id: capability(), owner, status: "waiting", fiat, target, createdAt: Date.now(), hit: null, delivered: false, checkedAt: null, deliveryAttemptAt: null });
export const listAlerts = (owner?: string) => listRecords<Alert>("alert", owner);
export async function removeAlert(id: string, owner: string) {
  const alert = await readRecord<Alert>(id, "alert");
  if (!alert) throw new ApiError("Alert not found.", 404);
  requireOwner(alert, owner);
  return changeRecord<Alert>(id, "alert", current => ({ ...current, status: "removed" }));
}
export async function checkAlerts(owner?: string) {
  const db = await readyDatabase();
  const pending = await db.execute({ sql: `SELECT data FROM records WHERE kind='alert' AND status='waiting'${owner === undefined ? "" : " AND owner=?"} ORDER BY COALESCE(json_extract(data,'$.checkedAt'),0),rowid LIMIT 500`, args: owner === undefined ? [] : [owner] });
  const alerts = pending.rows.map(row => JSON.parse(String(row.data)) as Alert);
  const quotes = new Map<string, Awaited<ReturnType<typeof loadQuote>> | null>();
  for (const fiat of new Set(alerts.map(alert => alert.fiat))) { try { quotes.set(fiat, await loadQuote(fiat, 25)); } catch { quotes.set(fiat, null); } }
  for (const alert of alerts) {
    const best = quotes.get(alert.fiat)?.quote.bestReachable;
    await changeRecord<Alert>(alert.id, "alert", current => current.status !== "waiting" ? current : { ...current, checkedAt: Date.now(), ...(best && best.rate >= current.target ? { status: "hit" as const, hit: { rate: best.rate, venue: best.venueName, at: Date.now() } } : {}) });
  }
  return alerts.length;
}
export async function deliverAlerts() {
  const destination = process.env.ALERT_WEBHOOK_URL;
  if (!destination || !destination.startsWith("https://")) return { configured: false, delivered: 0 };
  let delivered = 0;
  const db = await readyDatabase();
  const pending = await db.execute("SELECT data FROM records WHERE kind='alert' AND status='hit' AND json_extract(data,'$.delivered')=0 ORDER BY COALESCE(json_extract(data,'$.deliveryAttemptAt'),0),rowid LIMIT 10");
  for (const row of pending.rows) {
    const alert = JSON.parse(String(row.data)) as Alert;
    try {
      await changeRecord<Alert>(alert.id, "alert", current => ({ ...current, deliveryAttemptAt: Date.now() }));
      const response = await fetch(destination, { method: "POST", headers: { "content-type": "application/json", ...(process.env.ALERT_WEBHOOK_TOKEN ? { authorization: `Bearer ${process.env.ALERT_WEBHOOK_TOKEN}` } : {}) }, body: JSON.stringify({ event: "rate-alert", id: alert.id, fiat: alert.fiat, target: alert.target, hit: alert.hit }), signal: AbortSignal.timeout(5000), redirect: "error" });
      if (response.ok) { await changeRecord<Alert>(alert.id, "alert", current => ({ ...current, delivered: true })); delivered++; }
    } catch { /* Failed deliveries remain pending for the next scheduled run. */ }
  }
  return { configured: true, delivered };
}
export function publicAlert(alert: Alert) { const { owner, ...safe } = alert; void owner; return safe; }
