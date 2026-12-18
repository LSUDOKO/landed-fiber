import { randomBytes } from "node:crypto";
import { fiberLive, fiberPayer, fiberReceiver, usdToShannons } from "@/lib/fiber/client";
import { bad, json } from "@/lib/http";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

let cachedPubkey: string | null = null;

/**
 * Keysend tip: invoice-free Fiber payment from the payer node to the
 * receiver node (in production, to the family's node pubkey).
 * Demo mode simulates and labels it; live mode polls until Success.
 */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const amountUsd = Number(b?.amountUsd);
  if (!Number.isFinite(amountUsd) || amountUsd <= 0 || amountUsd > 1000) return bad("Tip must be between 0 and 1,000 (USD value).");

  if (!fiberLive) {
    return json({
      paymentHash: "0x" + randomBytes(32).toString("hex"),
      status: "Success",
      fee: "0x0",
      mode: "demo",
      secs: 0.4,
      note: "Simulated keysend — set FIBER_RPC_URL + FIBER_PAYER_RPC_URL for a real Fiber keysend.",
    });
  }

  const t0 = Date.now();
  try {
    cachedPubkey ??= String(((await fiberReceiver()!.nodeInfo()) as { pubkey?: string }).pubkey ?? "");
    if (!cachedPubkey) return bad("Receiver pubkey unavailable.", 502);
    const sent = await fiberPayer()!.sendKeysend(cachedPubkey, usdToShannons(amountUsd));
    const hash = sent.payment_hash ?? "";
    let status = sent.status ?? "Inflight";
    let fee = "0x0";
    const pending = (s: string) => !["Success", "Failed", "Failure"].includes(s);
    for (let i = 0; i < 15 && pending(status); i++) {
      await sleep(1000);
      try {
        const p = (await fiberPayer()!.getPayment(hash.startsWith("0x") ? hash.slice(2) : hash)) as { status?: string; fee?: string };
        status = p.status ?? status;
        fee = p.fee ?? fee;
      } catch {
        /* keep polling */
      }
    }
    return json({ paymentHash: hash, status, fee, mode: "live", secs: Math.round(((Date.now() - t0) / 1000) * 10) / 10 });
  } catch (e) {
    return json({ error: "Keysend failed on the Fiber node.", detail: e instanceof Error ? e.message : undefined }, { status: 502 });
  }
}
