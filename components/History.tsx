"use client";
import { useState } from "react";
import Link from "next/link";
import { formatFiat } from "@/lib/domain/money";
import { Step } from "./Step";

type Saved = {
  paymentHash: string;
  claimCode: string;
  fiat: string;
  fiatAmount: number;
  usdAmount: number;
  status: string;
  createdAt: string;
};

function load(): Saved[] {
  try {
    const raw = localStorage.getItem("landed-fiber-links");
    const list = raw ? (JSON.parse(raw) as Saved[]) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function History() {
  const [links] = useState<Saved[]>(load);
  const months = new Map<string, Saved[]>();
  for (const l of links) {
    const k = new Date(l.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" });
    months.set(k, [...(months.get(k) ?? []), l]);
  }

  return (
    <div className="stack" style={{ ["--gap" as string]: "1.25rem" }}>
      {links.length === 0 ? (
        <Step n={1} id="hist-empty" title="Nothing sent yet on this device" hint="Links you create live here, in your browser only. Open the send page to create your first Fiber hold invoice.">
          <Link className="btn" href="/send">
            Send money over Fiber
          </Link>
        </Step>
      ) : (
        [...months.entries()].map(([month, items], i) => (
          <Step key={month} n={i + 1} id={`hist-${month}`} title={month}>
            <ul className="venues">
              {items.map((l) => (
                <li key={l.paymentHash}>
                  <span>
                    <strong>{formatFiat(l.fiatAmount, l.fiat, l.fiat === "INR" ? "en-IN" : undefined)}</strong>
                    <span className="tag">{l.status}</span>
                  </span>
                  <span className="meta">
                    {formatFiat(l.usdAmount, "USD", "en-US")} sent ·{" "}
                    <Link href={`/r/${l.paymentHash}`}>receipt</Link> ·{" "}
                    <Link href={`/c?code=${encodeURIComponent(l.claimCode)}`}>claim link</Link>
                  </span>
                </li>
              ))}
            </ul>
          </Step>
        ))
      )}
    </div>
  );
}
