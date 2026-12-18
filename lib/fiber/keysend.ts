import "server-only";
import { ApiError, authorizePayer } from "@/lib/api";
import { insertRecord, readRecord, changeRecord } from "@/lib/database";
import { digest } from "@/lib/security";
import { decimalCents } from "@/lib/domain/transfer";
import { assetUnits, settlementAsset } from "./assets";
import { assetReady } from "./service";
import { fiberLive, fiberPayer, fiberReceiver } from "./client";
export type Tip = { id: string; owner: string; status: string; amountCents: number; paymentHash: string | null; fee: string | null; mode: "live" | "demo"; asset: string; createdAt: number; secs: number | null };
export async function refreshTip(tip: Tip) {
  if (tip.mode !== "live" || !tip.paymentHash || tip.status === "Success") return tip;
  try {
    const payment = await fiberPayer()!.getPayment(tip.paymentHash);
    return changeRecord<Tip>(tip.id, "tip", current => ({ ...current, status: String(payment.status ?? current.status), fee: typeof payment.fee === "string" ? payment.fee : current.fee, secs: payment.status === "Success" ? (Date.now() - current.createdAt) / 1000 : null }));
  } catch { return tip; }
}
export async function sendTip(owner: string, amount: string, key: string, req: Request) {
  const cents = decimalCents(amount);
  if (!cents) throw new ApiError("Enter a positive amount with at most two decimals.");
  const id = `tip:${digest(`${owner}:${key}`)}`;
  const prior = await readRecord<Tip>(id, "tip");
  if (prior) {
    if (prior.amountCents !== cents) throw new ApiError("This payment key was used for a different amount.", 409);
    return refreshTip(prior);
  }
  const asset = settlementAsset();
  if (fiberLive) { await assetReady(assetUnits(cents, asset), true); await authorizePayer(req, owner, cents); }
  let tip: Tip = { id, owner, status: "Submitting", amountCents: cents, paymentHash: null, fee: null, mode: fiberLive ? "live" : "demo", asset: asset.symbol, createdAt: Date.now(), secs: null };
  try { await insertRecord("tip", tip); } catch {
    const existing = await readRecord<Tip>(id, "tip");
    if (existing) {
      if (existing.amountCents !== cents) throw new ApiError("This payment key was used for a different amount.", 409);
      return refreshTip(existing);
    }
    throw new ApiError("Could not reserve payment.", 503);
  }
  if (!fiberLive) return changeRecord<Tip>(id, "tip", current => ({ ...current, status: "SimulatedSuccess", secs: 0 }));
  try {
    const receiver = await fiberReceiver()!.nodeInfo();
    const target = String(receiver.pubkey ?? "");
    if (!/^(?:0x)?(?:02|03)[a-f\d]{64}$/i.test(target)) throw new Error("Missing receiver pubkey.");
    const sent = await fiberPayer()!.sendKeysend(target, assetUnits(cents, asset), asset);
    tip = await changeRecord<Tip>(id, "tip", current => ({ ...current, paymentHash: sent.payment_hash ?? null, status: sent.status ?? "Inflight" }));
  } catch { return changeRecord<Tip>(id, "tip", current => ({ ...current, status: "Unknown" })); }
  for (let i = 0; i < 8 && !["Success", "Failed"].includes(tip.status); i++) { await new Promise(resolve => setTimeout(resolve, 500)); tip = await refreshTip(tip); }
  return tip;
}
export function publicTip(tip: Tip) { const { owner, ...safe } = tip; void owner; return safe; }
