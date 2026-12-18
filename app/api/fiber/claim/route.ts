import { fiberLive, fiberReceiver } from "@/lib/fiber/client";
import { decodeClaimCode, getInvoice, publicRecord, recordFromPayload } from "@/lib/fiber/store";
import { bad, json } from "@/lib/http";

/**
 * Claim = settle the hold invoice. The receiver presents the claim code;
 * the server (which holds the preimage) settles the invoice on the receiver
 * node. Re-claiming a settled invoice is idempotent.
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
    try {
      await fiberReceiver()!.settleInvoice(rec.paymentHash, rec.preimage);
    } catch (e) {
      return json(
        { error: "Settlement is pending on the Fiber node. Wait a moment and claim again — you will not be charged twice.", detail: e instanceof Error ? e.message : undefined },
        { status: 502 },
      );
    }
  }

  rec.status = "settled";
  rec.settledAt = now;
  rec.settledSecs = rec.paidAt ? Math.round(((now - rec.paidAt) / 1000) * 10) / 10 : null;
  return json({ invoice: publicRecord(rec), already: false });
}
