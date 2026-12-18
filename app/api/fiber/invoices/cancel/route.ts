import { fiberReceiver } from "@/lib/fiber/client";
import { getInvoice, publicRecord } from "@/lib/fiber/store";
import { bad, json } from "@/lib/http";

/** Sender cancels an unpaid hold invoice; live mode also cancels the fnn invoice. */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const rec = getInvoice(String(b?.paymentHash ?? ""));
  if (!rec) return bad("Invoice not found.", 404);
  if (rec.status === "settled") return bad("Already settled — cancel is no longer possible.", 409);
  if (rec.status === "paid") return bad("Already paid — the receiver can claim it until expiry.", 409);
  if (rec.mode === "live" && rec.status === "held") {
    try {
      await fiberReceiver()!.cancelInvoice(rec.paymentHash);
    } catch {
      /* local record still transitions; node invoice expires on its own */
    }
  }
  rec.status = "refunded";
  return json({ invoice: publicRecord(rec) });
}
