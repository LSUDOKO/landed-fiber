import { fiberPayer, fiberReceiver } from "@/lib/fiber/client";
import { getInvoice, publicRecord } from "@/lib/fiber/store";
import { bad, json } from "@/lib/http";

export async function GET(_req: Request, ctx: { params: Promise<{ paymentHash: string }> }) {
  const { paymentHash } = await ctx.params;
  const rec = getInvoice(paymentHash);
  if (!rec) return bad("Invoice not found on this server. In demo mode records reset when the server restarts.", 404);
  const pub = publicRecord(rec);
  // Live proof: ask the fnn nodes themselves what they think of this payment.
  let fiber: Record<string, unknown> | undefined;
  if (rec.mode === "live") {
    fiber = {};
    try {
      fiber.receiverInvoice = await fiberReceiver()!.getInvoice(rec.paymentHash);
    } catch (e) {
      fiber.receiverInvoiceError = e instanceof Error ? e.message : "unreachable";
    }
    try {
      fiber.payerPayment = await fiberPayer()!.getPayment(rec.paymentHash);
    } catch (e) {
      fiber.payerPaymentError = e instanceof Error ? e.message : "unreachable";
    }
  }
  return json({ invoice: pub, ...(fiber ? { fiber } : {}) });
}
