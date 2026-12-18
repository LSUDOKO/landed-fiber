"use client";
import { useEffect } from "react";
import { useAlertData } from "@/lib/alerts";
import { writeJson } from "@/lib/fiber/browser";
export default function AlertWatcher() {
  const { data, mutate } = useAlertData();
  const waiting = data?.alerts.some(alert => alert.status === "waiting") ?? false;
  useEffect(() => { if (!waiting) return; const timer = setInterval(() => { writeJson("/api/alerts/poll", {}).then(() => mutate()).catch(() => undefined); }, 60000); return () => clearInterval(timer); }, [waiting, mutate]);
  const hits = data?.alerts.filter(alert => alert.hit) ?? [];
  if (!hits.length) return null;
  return <div className="alert-banner glass" role="status">{hits.map(alert => <p key={alert.id} className="row"><span>Rate alert reached: {alert.hit!.rate.toFixed(2)} {alert.fiat} per dollar at {alert.hit!.venue}. <a href={`/send?fiat=${alert.fiat}`}>Open transfer</a></span><button className="linkish" onClick={() => { writeJson("/api/alerts", { id: alert.id }, "DELETE").then(() => mutate()).catch(() => undefined); }}>Dismiss</button></p>)}</div>;
}
