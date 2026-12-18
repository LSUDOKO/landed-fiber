import { getInvoice, publicRecord } from "@/lib/fiber/store";
import { bad, json } from "@/lib/http";

export async function GET(_req: Request, ctx: { params: Promise<{ paymentHash: string }> }) {
  const { paymentHash } = await ctx.params;
  const rec = getInvoice(paymentHash);
  if (!rec) return bad("Invoice not found on this server. In demo mode records reset when the server restarts.", 404);
  return json({ invoice: publicRecord(rec) });
}
