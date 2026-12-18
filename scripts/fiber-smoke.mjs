#!/usr/bin/env node
/**
 * End-to-end smoke test against a running Landed deployment.
 * Usage: BASE_URL=http://localhost:3000 node scripts/fiber-smoke.mjs [fiat]
 * Works in demo mode (simulated settlement, labelled) and live mode
 * (real fnn invoice -> payer send_payment -> receiver settle_invoice).
 */
const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const fiat = (process.argv[2] ?? "INR").toUpperCase();

const call = async (method, path, body) => {
  const r = await fetch(BASE + path, {
    method,
    headers: { "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${method} ${path} -> ${r.status}: ${data.error ?? JSON.stringify(data).slice(0, 200)}`);
  return data;
};

console.log("node status:", JSON.stringify(await call("GET", "/api/fiber/node")).slice(0, 300));

const quote = await call("GET", `/api/quote?fiat=${fiat}&amount=25`);
const best = quote.quote?.bestReachable;
if (!best) throw new Error("no reachable route in quote");
const fiatAmount = Math.round(best.withdrawalFee !== null ? best.net : best.gross);
console.log(`quote: 25 USD -> ${fiatAmount} ${fiat} @ ${best.venueName} rate ${best.rate}`);

const created = await call("POST", "/api/fiber/invoices", {
  fiat,
  usdAmount: 25.19,
  fiatAmount,
  rate: best.rate,
  senderCurrency: "USD",
  note: "smoke test",
});
const inv = created.invoice;
console.log(`invoice: ${inv.paymentHash} mode=${inv.mode} status=${inv.status}`);

const t0 = Date.now();
await call("POST", "/api/fiber/invoices/pay", { paymentHash: inv.paymentHash });
console.log(`paid in ${((Date.now() - t0) / 1000).toFixed(1)}s`);

const claimed = await call("POST", "/api/fiber/claim", { code: inv.claimCode });
console.log(`claim: status=${claimed.invoice.status} settledSecs=${claimed.invoice.settledSecs}`);

const receipt = await call("GET", `/api/fiber/invoices/${inv.paymentHash}`);
console.log(`receipt: ${receipt.invoice.status} — open ${BASE}/r/${inv.paymentHash}`);
console.log("SMOKE OK");
