import { fiberLive, fiberReceiver } from "@/lib/fiber/client";
import { decodeClaimCode, getInvoice, publicRecord, recordFromPayload } from "@/lib/fiber/store";
import { bad, json } from "@/lib/http";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Claim = settle the hold invoice. The receiver presents the claim code;
 * the server (which holds the preimage) settles the invoice on the receiver
 * node. Re-claiming a settled invoice is idempotent. Right after payment
 * the invoice may still be "Open" on the receiver for a few seconds, so
 * settlement retries briefly instead of failing the claim.
 */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const code = String(b?.code ?? "");
  const payload = decodeClaimCode(code);
  if (!payload) return bad("That code doesn't look right. Copy the whole claim code again.");

  let rec = getInvoice(payload.h);
  if (!rec) {
    if (fiberLive) return bad("This invoice is not on the receiver node. Ask the sender to re-send the claim link.", 404);
    rec = recordFromPayload(payload);
  }

  if (rec.status === "settled") return json({ invoice: publicRecord(rec), already: true });
  if (rec.status === "expired") {
    rec.status = "refunded";
    return json(
      { invoice: publicRecord(rec), already: false, message: "This invoice expired unclaimed, so the money went back to the sender." },
      { status: 410 },
    );
  }

  const now = Date.now();
  if (rec.mode === "live" && rec.preimage) {
    let lastErr: unknown = null;
    let settled = false;
    for (let attempt = 0; attempt < 8 && !settled; attempt++) {
      try {
        await fiberReceiver()!.settleInvoice(rec.paymentHash, rec.preimage);
        settled = true;
      } catch (e) {
        lastErr = e;
        const msg = e instanceof Error ? e.message : "";
        if (!/still open/i.test(msg)) break;
        await sleep(1500);
      }
    }
    if (!settled) {
      return json(
        { error: "Settlement is pending on the Fiber node. Wait a moment and claim again — you will not be charged twice.", detail: lastErr instanceof Error ? lastErr.message : undefined },
        { status: 502 },
      );
    }
  }

  rec.status = "settled";
  rec.settledAt = now;
  rec.settledSecs = rec.paidAt ? Math.round(((now - rec.paidAt) / 1000) * 10) / 10 : null;
  return json({ invoice: publicRecord(rec), already: false });
}
