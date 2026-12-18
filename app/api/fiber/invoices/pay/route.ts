import { fiberPayer } from "@/lib/fiber/client";
import { getInvoice, publicRecord } from "@/lib/fiber/store";
import { bad, json } from "@/lib/http";

/**
 * Pay a hold invoice from the sender node.
 * Idempotent: paying an already-paid or settled invoice returns its status
 * instead of charging twice. On a node error we report "check status"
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
  // Demo mode: the in-browser demo payer is simulated server-side and labelled as such in the UI.

  rec.status = "paid";
  rec.paidAt = Date.now();
  return json({ invoice: publicRecord(rec), already: false });
}
