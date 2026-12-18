"use client";
import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CORRIDORS } from "@/lib/corridors";
import { formatFiat } from "@/lib/domain/money";
import { Step } from "./Step";

/** "Request from home": family asks for an exact amount; the sender opens the link and pays the invoice. */
export function RequestFlow() {
  const [fiat, setFiat] = useState("INR");
  const [amount, setAmount] = useState("5000");
  const [name, setName] = useState("");
  const [reason, setReason] = useState("medicine");

  const corridor = CORRIDORS.find((c) => c.fiat === fiat)!;
  const normalized = amount.replace(",", ".");
  const valid = Number.isFinite(Number(normalized)) && Number(normalized) > 0 && Number(normalized) <= 1e9;
  const params = new URLSearchParams({ fiat, exact: normalized || "0" });
  if (name.trim()) params.set("from", name.trim());
  if (reason.trim()) params.set("reason", reason.trim());
  const link = typeof window !== "undefined" ? `${window.location.origin}/send?${params.toString()}` : `/send?${params.toString()}`;
  const amtNum = Number(amount.replace(",", ".")) || 0;
  const waText = `Please send ${formatFiat(amtNum, fiat, corridor.locale)}${reason ? ` for ${reason}` : ""} — pay here: ${link}`;

  return (
    <div className="stack" style={{ ["--gap" as string]: "1.25rem" }}>
      <Step n={1} id="rq-title" title="Ask for money, exactly" hint="Request an indicative local amount. The server calculates upward-rounded funding after its quoted fee; cash-out is not connected.">
        <div className="field-pair">
          <div>
            <label htmlFor="rq-amt">Amount you need ({fiat})</label>
            <input id="rq-amt" className="amount-input" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
          <div>
            <label htmlFor="rq-fiat">Currency</label>
            <select id="rq-fiat" value={fiat} onChange={(e) => setFiat(e.target.value)}>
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
            <label htmlFor="rq-name">Your name (as they know you)</label>
            <input id="rq-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Amma" />
          </div>
          <div>
            <label htmlFor="rq-reason">For</label>
            <input id="rq-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="medicine / school fees" />
          </div>
        </div>
      </Step>

      <Step n={2} id="rq-share" title="Send it on WhatsApp" hint="They request a server quote and pay a testnet Fiber invoice. The requested fiat value is indicative, not a bank payout.">
        {!valid ? <p className="notice danger" role="alert">Enter a positive amount up to 1,000,000,000 before sharing.</p> : null}
        {valid ? <><p className="small" style={{ wordBreak: "break-all" }}>
          <a href={link}>{link}</a>
        </p>
        <div className="row">
          <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(waText)}`} target="_blank" rel="noreferrer">
            Share on WhatsApp
          </a>
        </div>
        <div className="qr">
          <QRCodeSVG value={link} size={160} />
        </div></> : null}
      </Step>
    </div>
  );
}
