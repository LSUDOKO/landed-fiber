import { fiberPayer, fiberReceiver } from "@/lib/fiber/client";
import { getInvoice, publicRecord } from "@/lib/fiber/store";
import { bad, json } from "@/lib/http";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Receiver-side invoice status from fnn ("Open" | "Received" | "Paid" | …). */
async function receiverStatus(paymentHash: string): Promise<string | null> {
  try {
    const raw = (await fiberReceiver()!.getInvoice(paymentHash)) as { status?: string };
    return raw?.status ?? null;
  } catch {
    return null;
  }
}

/**
 * Pay a hold invoice from the sender node.
 * Idempotent: paying an already-paid or settled invoice returns its status
 * instead of charging twice, and an in-flight payment is never re-sent.
 * Returns only once the receiver node reports the TLC as Received (funds
 * locked with the receiver) — before that it asks the user to check status
 * rather than inviting a blind retry.
 */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const hash = String(b?.paymentHash ?? "");
  const rec = getInvoice(hash);
  if (!rec) return bad("Invoice not found. Create a fresh one from the send page.", 404);
  if (rec.status === "settled" || rec.status === "paid") {
    return json({ invoice: publicRecord(rec), already: true });
  }
  if (rec.status === "expired") {
    return bad("This invoice expired before it was paid. Create a fresh one — nothing was charged.", 410);
  }

  if (rec.mode === "live" && rec.invoice) {
    const payer = fiberPayer();
    if (!payer) return bad("No payer Fiber node is configured (set FIBER_PAYER_RPC_URL).", 502);

    let existing: Record<string, unknown> | null = null;
    try {
      existing = (await payer.getPayment(rec.paymentHash)) as Record<string, unknown>;
    } catch {
      existing = null;
    }
    const alreadyInflight = existing && (existing.status === "Inflight" || existing.status === "Success");

    if (!alreadyInflight) {
      try {
        await payer.sendPayment(rec.invoice);
      } catch (e) {
        return json(
          {
            error: "Payment could not be confirmed yet. Do not pay again blindly — check the invoice status.",
            detail: e instanceof Error ? e.message : undefined,
          },
          { status: 502 },
        );
      }
    }

    // Poll until the receiver node actually holds the TLC.
    let status: string | null = null;
    for (let i = 0; i < 12; i++) {
      status = await receiverStatus(rec.paymentHash);
      if (status === "Received" || status === "Paid") break;
      await sleep(1000);
    }
    if (status !== "Received" && status !== "Paid") {
      return json(
        {
          error: "Payment sent but not yet received by the Fiber node. Check status in a few seconds — do not pay again.",
          detail: `receiver invoice status: ${status ?? "unknown"}`,
        },
        { status: 502 },
      );
    }
  }
  // Demo mode: the in-browser demo payer is simulated server-side and labelled as such in the UI.

  rec.status = "paid";
  rec.paidAt = Date.now();
  return json({ invoice: publicRecord(rec), already: false });
}
