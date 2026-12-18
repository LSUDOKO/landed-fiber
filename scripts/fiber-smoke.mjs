#!/usr/bin/env node
const base = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const fiat = (process.argv[2] ?? "INR").toUpperCase();
let cookie = "";
async function call(method, path, body) {
  const response = await fetch(base + path, { method, headers: { "content-type": "application/json", "x-landed-write": "1", ...(cookie ? { cookie } : {}), ...(process.env.FIBER_PAYER_ACCESS_KEY ? { "x-payer-key": process.env.FIBER_PAYER_ACCESS_KEY } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  const session = response.headers.get("set-cookie"); if (session) cookie = session.split(";")[0];
  const data = await response.json(); if (!response.ok) throw new Error(`${method} ${path}: ${response.status} ${data.error}`);
  return data;
}
const health = await call("GET", "/api/fiber/node");
if (!health.ready) throw new Error("Required persistent storage or live receiver asset channel is unavailable.");
console.log(`mode=${health.mode}; asset=${health.asset?.symbol}; persistence=${health.persistence}`);
const { quote } = await call("POST", "/api/fiber/quotes", { fiat, senderCurrency: "USD", amount: process.env.SMOKE_USD ?? "0.10" });
const { invoice } = await call("POST", "/api/fiber/invoices", { quoteId: quote.id, note: "Internal smoke test" });
const unpaid = await fetch(base + "/api/fiber/claim", { method: "POST", headers: { "content-type": "application/json", "x-landed-write": "1" }, body: JSON.stringify({ code: invoice.claimCode }) });
if (unpaid.ok) throw new Error("Unpaid claim unexpectedly succeeded.");
let paid = (await call("POST", "/api/fiber/invoices/pay", { paymentHash: invoice.paymentHash })).invoice;
for (let i = 0; i < 12 && paid.status === "submitting"; i++) { await new Promise(resolve => setTimeout(resolve, 1000)); paid = (await call("GET", `/api/fiber/invoices/${invoice.paymentHash}`)).invoice; }
if (paid.status !== "paid") throw new Error(`Payment is ${paid.status}; check status before any retry.`);
let claimed;
for (let i = 0; i < 8; i++) { claimed = (await call("POST", "/api/fiber/claim", { code: invoice.claimCode })).invoice; if (claimed.status === "settled") break; await new Promise(resolve => setTimeout(resolve, 1000)); }
if (claimed.status !== "settled") throw new Error(`Settlement is ${claimed.status}; do not assume success.`);
const receipt = await call("GET", `/api/fiber/invoices/${invoice.paymentHash}`);
if (/preimageCipher|payment_preimage|claimCipher/.test(JSON.stringify(receipt))) throw new Error("Receipt leaked a payment secret.");
console.log(JSON.stringify({ paymentHash: invoice.paymentHash, status: receipt.invoice.status, receiver: receipt.invoice.receiverStatus, payer: receipt.invoice.payerStatus, settledSecs: receipt.invoice.settledSecs }));
console.log("SMOKE OK");
