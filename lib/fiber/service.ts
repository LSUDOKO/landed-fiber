import "server-only";
import { ApiError, authorizePayer, requireOwner } from "@/lib/api";
import { changeRecord } from "@/lib/database";
import { getLockedQuote, type LockedQuote } from "@/lib/quotes";
import { decrypt } from "@/lib/security";
import { INVOICE_MINS } from "@/lib/domain/transfer";
import { fiberLive, fiberPayer, fiberReceiver } from "./client";
import { assetUnits, matchingChannel, settlementAsset } from "./assets";
import { changeStatus, claimCodeFor, getInvoice, newInvoiceRecord, publicRecord, updateInvoice, type InvoiceRecord } from "./store";

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
export async function requireInvoice(hash: string) {
  const record = await getInvoice(hash);
  if (!record) throw new ApiError("Invoice not found.", 404);
  return record;
}
export async function assetReady(amount: bigint, payerSide = false) {
  const node = payerSide ? fiberPayer() : fiberReceiver();
  if (!node) throw new ApiError("A live Fiber node is not configured.", 503);
  const asset = settlementAsset();
  const { channels } = await node.listChannels();
  if (!channels.some(channel => matchingChannel(channel, asset) && BigInt(String(channel[payerSide ? "local_balance" : "remote_balance"] ?? "0x0")) >= amount)) throw new ApiError("No matching funded settlement-asset channel is ready.", 503);
}
export async function createInvoice(owner: string, quoteId: string, note: string | null, poolId: string | null = null) {
  const quote = await getLockedQuote(quoteId);
  if (!quote) throw new ApiError("Quote not found.", 404);
  requireOwner(quote, owner);
  const prior = quote.invoiceHash;
  if (prior) {
    const existing = await requireInvoice(prior);
    if (existing.poolId !== poolId) throw new ApiError("This quote was already used for another transfer.", 409);
    return existing;
  }
  if (quote.expiresAt <= Date.now()) throw new ApiError("Quote expired. Request a fresh quote.", 410);
  if (quote.status !== "locked") throw new ApiError("Invoice creation is already in progress. Check your history.", 409);
  const asset = settlementAsset();
  const units = assetUnits(quote.usdCents, asset);
  if (fiberLive) await assetReady(units);
  await changeRecord<LockedQuote>(quote.id, "quote", current => {
    if (current.status !== "locked" || current.expiresAt <= Date.now()) throw new ApiError("Quote already used or expired.", 409);
    return { ...current, status: "creating" };
  });
  let record = await newInvoiceRecord({ owner, invoice: null, mode: fiberLive ? "live" : "demo", fiat: quote.fiat, usdAmount: quote.usdCents / 100, usdCents: quote.usdCents, fiatAmount: quote.fiatAmount, rate: quote.rate, senderCurrency: quote.senderCurrency, senderAmount: quote.senderAmount, feeCents: quote.feeCents, asset: asset.symbol, assetAmount: units.toString(), quoteId, kind: poolId ? "pool" : "send", poolId, note, expiresAt: Date.now() + INVOICE_MINS * 60_000, paymentDeadline: null });
  await changeRecord<LockedQuote>(quote.id, "quote", current => ({ ...current, status: "used", invoiceHash: record.paymentHash }));
  if (fiberLive) {
    try {
      const invoice = await fiberReceiver()!.newInvoice({ amount: units, description: `Landed indicative ${quote.fiatAmount} ${quote.fiat}`, paymentHash: record.paymentHash, asset });
      if (!invoice.invoice) throw new Error("Missing invoice address.");
      record = await updateInvoice(record.id, current => ({ ...current, invoice: invoice.invoice }));
    } catch {
      await updateInvoice(record.id, current => changeStatus(current, "failed"));
      throw new ApiError("Live invoice creation failed. No demo payment was substituted; request a new quote.", 503);
    }
  }
  return record;
}

export async function reconcile(record: InvoiceRecord) {
  let receiverStatus = record.receiverStatus; let payerStatus = record.payerStatus; let fee = record.fee;
  if (record.mode === "live") {
    try { receiverStatus = String((await fiberReceiver()!.getInvoice(record.id)).status ?? "Unknown"); } catch { return record; }
    try { const payment = await fiberPayer()?.getPayment(record.id); payerStatus = payment ? String(payment.status ?? "Unknown") : null; fee = typeof payment?.fee === "string" ? payment.fee : fee; } catch { payerStatus = null; }
  }
  let deadline = record.paymentDeadline;
  if (record.mode === "live" && receiverStatus === "Received" && !deadline) {
    try {
      const { channels } = await fiberReceiver()!.listChannels();
      for (const channel of channels) for (const tlc of (channel.pending_tlcs ?? []) as Record<string, unknown>[]) {
        if (String(tlc.payment_hash).replace(/^0x/, "") === record.id && typeof tlc.expiry === "string") deadline = Number(BigInt(tlc.expiry));
      }
    } catch { /* Missing timeout evidence must not become a refund promise. */ }
  }
  return updateInvoice(record.id, current => {
    const proof = { receiverStatus, payerStatus, fee, paymentDeadline: deadline };
    if (receiverStatus === "Paid") return changeStatus(current, "settled", { ...proof, paidAt: current.paidAt ?? Date.now(), settledAt: current.settledAt ?? Date.now(), settledSecs: current.settledSecs ?? (current.paidAt ? (Date.now() - current.paidAt) / 1000 : null) });
    if (current.status === "cancelling" && receiverStatus === "Cancelled") return changeStatus(current, "cancelled", proof);
    if (receiverStatus === "Received" && !["settled", "settling", "refunded"].includes(current.status)) return changeStatus(current, deadline && deadline < Date.now() ? "refund_pending" : "paid", { ...proof, paidAt: current.paidAt ?? Date.now() });
    if (["paid", "settling", "refund_pending"].includes(current.status) && ["Failed", "Failure"].includes(payerStatus ?? "") && ["Cancelled", "Expired"].includes(receiverStatus ?? "")) return changeStatus(current, "refunded", proof);
    if (["paid", "settling"].includes(current.status) && deadline && deadline < Date.now()) return changeStatus(current, "refund_pending", proof);
    if (current.status === "created" && current.expiresAt < Date.now()) return changeStatus(current, "expired", proof);
    return { ...current, ...proof };
  });
}

export async function payInvoice(hash: string, owner: string, req: Request) {
  let record = await requireInvoice(hash); requireOwner(record, owner);
  record = await reconcile(record);
  if (["paid", "settled", "settling"].includes(record.status)) return record;
  if (record.status !== "created") throw new ApiError(record.status === "submitting" ? "Payment is pending. Check status; do not send it again." : "This invoice cannot be paid.", 409);
  if (record.mode === "live") {
    await authorizePayer(req, owner, record.usdCents);
    await assetReady(BigInt(record.assetAmount), true);
    if (!record.invoice) throw new ApiError("Live invoice address unavailable.", 503);
  }
  record = await updateInvoice(hash, current => {
    if (current.status !== "created") throw new ApiError("A payment request is already in progress.", 409);
    return changeStatus(current, "submitting");
  });
  if (record.mode === "demo") return updateInvoice(hash, current => changeStatus(current, "paid", { paidAt: Date.now(), receiverStatus: "SimulatedReceived", payerStatus: "SimulatedInflight" }));
  try { await fiberPayer()!.sendPayment(record.invoice!); } catch { throw new ApiError("Payment outcome is uncertain. Check status before any retry.", 502); }
  for (let i = 0; i < 8; i++) {
    record = await reconcile(record);
    if (record.status !== "submitting") break;
    await sleep(750);
  }
  return record;
}

export async function settleInvoice(record: InvoiceRecord) {
  record = await reconcile(record);
  if (record.status === "settled") return record;
  if (record.status !== "paid" && record.status !== "settling") throw new ApiError("This invoice has not received a payment or cannot be claimed.", 409);
  record = await updateInvoice(record.id, current => {
    if (current.status === "settled") return current;
    if (!["paid", "settling"].includes(current.status)) throw new ApiError("Invoice is not claimable.", 409);
    return changeStatus(current, "settling");
  });
  if (record.status === "settled") return record;
  if (record.mode === "live") {
    let success = false;
    for (let i = 0; i < 6; i++) {
      try { await fiberReceiver()!.settleInvoice(record.id, decrypt(record.preimageCipher)); success = true; break; }
      catch (e) { if (!(e instanceof Error) || !/still open/i.test(e.message)) break; await sleep(1000); }
    }
    if (!success) return reconcile(record);
    for (let i = 0; i < 8; i++) {
      record = await reconcile(record);
      if (record.status === "settled") return record;
      await sleep(750);
    }
    return record;
  }
  return updateInvoice(record.id, current => changeStatus(current, "settled", { settledAt: Date.now(), settledSecs: current.paidAt ? (Date.now() - current.paidAt) / 1000 : null, receiverStatus: "SimulatedPaid", payerStatus: "SimulatedSuccess" }));
}

export async function cancelInvoice(hash: string, owner: string) {
  let record = await requireInvoice(hash); requireOwner(record, owner);
  record = await reconcile(record);
  if (record.status === "cancelled") return record;
  if (!["created", "expired"].includes(record.status)) throw new ApiError("Only unpaid invoices can be cancelled.", 409);
  await updateInvoice(hash, current => {
    if (!["created", "expired"].includes(current.status)) throw new ApiError("Invoice is no longer unpaid.", 409);
    return changeStatus(current, "cancelling");
  });
  if (record.mode === "live") {
    try { await fiberReceiver()!.cancelInvoice(hash); } catch {
      await reconcile(await requireInvoice(hash));
      throw new ApiError("Node cancellation was not confirmed. Check status.", 502);
    }
  }
  return updateInvoice(hash, current => changeStatus(current, "cancelled"));
}
export const senderView = (record: InvoiceRecord) => ({ ...publicRecord(record), claimCode: record.poolId ? null : claimCodeFor(record) });
