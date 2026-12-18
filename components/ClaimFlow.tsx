"use client";
import { useEffect, useState } from "react";
import { formatFiat } from "@/lib/domain/money";
import { Rows, Step } from "./Step";

type ClaimInvoice = {
  paymentHash: string;
  fiat: string;
  fiatAmount: number;
  usdAmount: number;
  rate: number;
  status: string;
  mode: "live" | "demo";
  settledSecs: number | null;
  note: string | null;
};

const STR = {
  en: {
    title: "You've been sent money",
    sub: "Open your link or paste the claim code. No wallet, no app, nothing to install.",
    preview: "Locked for you",
    claim: "Claim it now",
    claiming: "Claiming…",
    claimed: "Claimed — it's yours",
    cashout: "Cash out to bank / UPI",
    cashoutDemo: "Demo cash-out: in production this hands off to a licensed cash-out partner. Your Fiber balance is settled either way.",
    receipt: "View receipt",
    codeLabel: "Claim code",
    paste: "Paste claim code",
    lang: "EN",
  },
  hi: {
    title: "आपको पैसे भेजे गए हैं",
    sub: "अपना लिंक खोलें या क्लेम कोड डालें। कोई वॉलेट नहीं, कोई ऐप नहीं।",
    preview: "आपके लिए लॉक है",
    claim: "अभी क्लेम करें",
    claiming: "क्लेम हो रहा है…",
    claimed: "क्लेम हो गया — पैसे आपके हैं",
    cashout: "बैंक / UPI में निकालें",
    cashoutDemo: "डेमो कैश-आउट: प्रोडक्शन में यह लाइसेंस प्राप्त पार्टनर को जाएगा। आपका Fiber बैलेंस पहले ही सेटल हो चुका है।",
    receipt: "रसीद देखें",
    codeLabel: "क्लेम कोड",
    paste: "क्लेम कोड डालें",
    lang: "हिन्दी",
  },
} as const;

function decodePreview(code: string): { fiat: string; amt: number; note: string | null } | null {
  try {
    const b64 = code.trim().replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    const p = JSON.parse(atob(padded)) as { fiat?: string; amt?: number; note?: string | null };
    if (typeof p.fiat !== "string" || typeof p.amt !== "number") return null;
    return { fiat: p.fiat, amt: p.amt, note: p.note ?? null };
  } catch {
    return null;
  }
}

export function ClaimFlow() {
  const [lang, setLang] = useState<keyof typeof STR>("en");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<ClaimInvoice | null>(null);
  const [cashoutMsg, setCashoutMsg] = useState(false);
  const t = STR[lang];

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- one-time URL/code read after mount */
    const q = new URLSearchParams(window.location.search);
    const c = q.get("code");
    if (c) setCode(c);
    if (navigator.language.toLowerCase().startsWith("hi")) setLang("hi");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const preview = code ? decodePreview(code) : null;

  const claim = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/fiber/claim", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await r.json().catch(() => ({}))) as { invoice?: ClaimInvoice; error?: string; message?: string };
      if (!r.ok) throw new Error(data.error ?? data.message ?? "Claim failed. Try again in a moment.");
      if (data.invoice) setDone(data.invoice);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Claim failed. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack" style={{ ["--gap" as string]: "1.25rem" }}>
      <div className="row" style={{ justifyContent: "flex-end" }}>
        <span className="seg" role="radiogroup" aria-label="Language">
          {(Object.keys(STR) as (keyof typeof STR)[]).map((l) => (
            <label key={l} className={lang === l ? "on" : undefined}>
              <input type="radio" name="claim-lang" value={l} checked={lang === l} onChange={() => setLang(l)} />
              {STR[l].lang}
            </label>
          ))}
        </span>
      </div>

      <Step n={1} id="claim-title" title={t.title} hint={t.sub}>
        {!done && preview ? (
          <>
            <p className="figure">{formatFiat(preview.amt, preview.fiat, preview.fiat === "INR" ? "en-IN" : undefined)}</p>
            <p className="small muted">
              {t.preview}
              {preview.note ? ` · “${preview.note}”` : ""}
            </p>
          </>
        ) : null}
        {!done ? (
          <>
            <label htmlFor="claim-code">{t.codeLabel}</label>
            <textarea id="claim-code" rows={3} value={code} onChange={(e) => setCode(e.target.value)} placeholder={t.paste} />
            {error ? (
              <p className="notice danger" role="alert">
                {error}
              </p>
            ) : null}
            <button type="button" className="btn wide" disabled={busy || !code.trim()} onClick={claim}>
              {busy ? t.claiming : t.claim}
            </button>
          </>
        ) : (
          <>
            <p className="notice ok" role="status">
              {t.claimed}: <strong>{formatFiat(done.fiatAmount, done.fiat, done.fiat === "INR" ? "en-IN" : undefined)}</strong>
            </p>
            <Rows
              rows={[
                ["Status", done.status],
                ["Mode", done.mode === "live" ? "Settled on Fiber testnet" : "Demo settlement (no fnn node configured)"],
                done.settledSecs !== null ? ["Paid → settled", `${done.settledSecs}s`] : null,
              ]}
            />
            {!cashoutMsg ? (
              <button type="button" className="btn wide" onClick={() => setCashoutMsg(true)}>
                {t.cashout}
              </button>
            ) : (
              <p className="notice small" role="status">
                {t.cashoutDemo}
              </p>
            )}
            <a className="btn secondary wide" href={`/r/${done.paymentHash}`}>
              {t.receipt}
            </a>
          </>
        )}
      </Step>
    </div>
  );
}
