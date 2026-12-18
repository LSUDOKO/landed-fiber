"use client";
import { useEffect, useState } from "react";
import { formatFiat } from "@/lib/domain/money";
import { writeJson, type BrowserInvoice } from "@/lib/fiber/browser";
import { Rows, Step } from "./Step";
const TEXT = {
  en: { language: "English", title: "You've been sent a Fiber payment", hint: "Paste the private claim code to check its server record.", code: "Claim code", preview: "Check claim", claim: "Claim it now", busy: "Checking…", settled: "Fiber settlement confirmed", pending: "Settlement pending — check again, do not assume success", unavailable: "Bank / UPI cash-out unavailable: no licensed payout partner is connected. Settlement credits the operator-controlled Fiber node, not a personal bank account.", demo: "Simulated demo — no funds moved", live: "Live Fiber testnet", error: "Could not complete this action. Check the code and payment status, then try again.", receipt: "View receipt", status: "Status", amount: "Indicative fiat value" },
  hi: { language: "हिन्दी", title: "आपको Fiber भुगतान भेजा गया है", hint: "सर्वर पर विवरण देखने के लिए निजी क्लेम कोड डालें।", code: "क्लेम कोड", preview: "क्लेम जाँचें", claim: "अभी क्लेम करें", busy: "जाँच हो रही है…", settled: "Fiber सेटलमेंट की पुष्टि हुई", pending: "सेटलमेंट लंबित है — फिर जाँचें, सफलता न मानें", unavailable: "बैंक / UPI निकासी उपलब्ध नहीं है: लाइसेंस प्राप्त भुगतान पार्टनर जुड़ा नहीं है। रकम संचालक के Fiber नोड पर जाती है, आपके बैंक खाते में नहीं।", demo: "सिम्युलेटेड डेमो — पैसे नहीं भेजे गए", live: "लाइव Fiber टेस्टनेट", error: "कार्रवाई पूरी नहीं हुई। कोड और भुगतान की स्थिति जाँचकर फिर प्रयास करें।", receipt: "रसीद देखें", status: "स्थिति", amount: "अनुमानित स्थानीय रकम" },
  id: { language: "Bahasa Indonesia", title: "Anda menerima pembayaran Fiber", hint: "Tempel kode klaim pribadi untuk memeriksa catatan server.", code: "Kode klaim", preview: "Periksa klaim", claim: "Klaim sekarang", busy: "Memeriksa…", settled: "Penyelesaian Fiber terkonfirmasi", pending: "Penyelesaian tertunda — periksa lagi, jangan anggap berhasil", unavailable: "Penarikan bank / UPI belum tersedia: mitra pembayaran berlisensi belum terhubung. Dana masuk ke node Fiber operator, bukan rekening bank pribadi.", demo: "Demo simulasi — tidak ada dana dipindahkan", live: "Fiber testnet langsung", error: "Tindakan gagal. Periksa kode dan status pembayaran, lalu coba lagi.", receipt: "Lihat tanda terima", status: "Status", amount: "Nilai fiat indikatif" },
} as const;
const STATUS: Record<keyof typeof TEXT, Record<string, string>> = {
  en: { created: "Awaiting payment", paid: "Payment received, held", settled: "Settled", cancelled: "Cancelled", expired: "Expired", refunded: "Refund confirmed", refund_pending: "Refund pending", settling: "Settlement pending", submitting: "Payment pending", cancelling: "Cancellation pending", failed: "Failed" },
  hi: { created: "भुगतान का इंतज़ार", paid: "भुगतान मिला, होल्ड पर", settled: "सेटल हुआ", cancelled: "रद्द", expired: "समय समाप्त", refunded: "रिफंड की पुष्टि", refund_pending: "रिफंड लंबित", settling: "सेटलमेंट लंबित", submitting: "भुगतान लंबित", cancelling: "रद्द करना लंबित", failed: "विफल" },
  id: { created: "Menunggu pembayaran", paid: "Pembayaran diterima, ditahan", settled: "Selesai", cancelled: "Dibatalkan", expired: "Kedaluwarsa", refunded: "Pengembalian terkonfirmasi", refund_pending: "Pengembalian tertunda", settling: "Penyelesaian tertunda", submitting: "Pembayaran tertunda", cancelling: "Pembatalan tertunda", failed: "Gagal" },
};
export function ClaimFlow() {
  const [lang, setLang] = useState<keyof typeof TEXT>("en");
  const [code, setCode] = useState("");
  const [invoice, setInvoice] = useState<BrowserInvoice | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const t = TEXT[lang];
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- initial URL and locale onboarding */
    setCode(new URLSearchParams(window.location.search).get("code") ?? "");
    if (navigator.language.startsWith("hi")) setLang("hi");
    if (navigator.language.startsWith("id")) setLang("id");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);
  async function action(claim: boolean) { setBusy(true); setError(false); try { const data = await writeJson<{ invoice: BrowserInvoice }>(claim ? "/api/fiber/claim" : "/api/fiber/claim/preview", { code: code.trim() }); setInvoice(data.invoice); } catch { setError(true); } finally { setBusy(false); } }
  return <div className="stack" lang={lang}><div className="row">{(Object.keys(TEXT) as (keyof typeof TEXT)[]).map(language => <button className="btn secondary" key={language} aria-pressed={lang === language} onClick={() => setLang(language)}>{TEXT[language].language}</button>)}</div><Step n={1} id="claim-title" title={t.title} hint={t.hint}>
    <label htmlFor="claim-code">{t.code}</label><textarea id="claim-code" rows={3} value={code} onChange={event => { setCode(event.target.value); setInvoice(null); setError(false); }} />
    {error && <p className="notice danger" role="alert">{t.error}</p>}
    <button className="btn secondary wide" disabled={busy || !code.trim()} onClick={() => action(false)}>{busy ? t.busy : t.preview}</button>
    {invoice && <><Rows rows={[[t.amount, formatFiat(invoice.fiatAmount, invoice.fiat)], [t.status, STATUS[lang][invoice.status] ?? invoice.status], ["Fiber", invoice.mode === "live" ? t.live : t.demo]]} />
      {["paid", "settling"].includes(invoice.status) && <button className="btn wide" disabled={busy} onClick={() => action(true)}>{busy ? t.busy : t.claim}</button>}
      {invoice.status === "settled" && <p className="notice ok" role="status">{t.settled}</p>}
      {invoice.status === "settling" && <p className="notice" role="status">{t.pending}</p>}
      <a className="btn secondary" href={`/r/${invoice.paymentHash}`}>{t.receipt}</a></>}
    <p className="notice small">{t.unavailable}</p>
  </Step></div>;
}
