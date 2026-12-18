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
  const params = new URLSearchParams({ fiat, exact: amount || "0" });
  if (name.trim()) params.set("from", name.trim());
  if (reason.trim()) params.set("reason", reason.trim());
  const link = typeof window !== "undefined" ? `${window.location.origin}/send?${params.toString()}` : `/send?${params.toString()}`;
  const amtNum = Number(amount.replace(",", ".")) || 0;
  const waText = `Please send ${formatFiat(amtNum, fiat, corridor.locale)}${reason ? ` for ${reason}` : ""} — pay here: ${link}`;

  return (
    <div className="stack" style={{ ["--gap" as string]: "1.25rem" }}>
      <Step n={1} id="rq-title" title="Ask for money, exactly" hint="Your family abroad opens this link and pays in Fiber. You get the exact amount — no rounding surprises.">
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

      <Step n={2} id="rq-share" title="Send it on WhatsApp" hint="One tap. They pay from the browser — no wallet to install, no account to create.">
        <p className="small" style={{ wordBreak: "break-all" }}>
          <a href={link}>{link}</a>
        </p>
        <div className="row">
          <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(waText)}`} target="_blank" rel="noreferrer">
            Share on WhatsApp
          </a>
        </div>
        <div className="qr">
          <QRCodeSVG value={link} size={160} />
        </div>
      </Step>
    </div>
  );
}
