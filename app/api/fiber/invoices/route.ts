import { getCorridor } from "@/lib/corridors";
import { fiberLive, fiberReceiver, usdToShannons } from "@/lib/fiber/client";
import { claimCodeFor, newInvoiceRecord, publicRecord } from "@/lib/fiber/store";
import { bad, json } from "@/lib/http";

export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b) return bad("Expected a JSON body.");
  const fiat = String(b.fiat ?? "").toUpperCase();
  const corridor = getCorridor(fiat);
  if (!corridor) return bad(`Unsupported currency. Supported: ${["INR", "IDR", "TRY", "BRL"].join(", ")}`);
  const usdAmount = Number(b.usdAmount);
  const fiatAmount = Number(b.fiatAmount);
  const rate = Number(b.rate);
  if (!Number.isFinite(usdAmount) || usdAmount <= 0 || usdAmount > 100_000) return bad("Amount must be between 0 and 100,000.");
  if (!Number.isFinite(fiatAmount) || fiatAmount <= 0) return bad("Receiver amount is missing. Refresh the quote and try again.");
  if (!Number.isFinite(rate) || rate <= 0) return bad("Rate is missing. Refresh the quote and try again.");
  const senderCurrencyRaw = String(b.senderCurrency ?? "USD").toUpperCase();
  const senderCurrency = /^[A-Z]{3}$/.test(senderCurrencyRaw) ? senderCurrencyRaw : "USD";
  const note = b.note ? String(b.note).slice(0, 140) : null;

  const rec = newInvoiceRecord({
    fiat,
    usdAmount,
    fiatAmount,
    rate,
    senderCurrency,
    note,
    mode: "demo",
  });

  // Live mode: create the hold invoice on the receiver fnn node with our
  // payment_hash, so the preimage we hold is the only way to settle it.
  let fiberError: string | null = null;
  if (fiberLive) {
    try {
      const inv = await fiberReceiver()!.newInvoice({
        amountShannons: usdToShannons(usdAmount),
        description: `Landed: ${fiatAmount} ${fiat} claim`,
        expirySecs: 3600,
        paymentHash: rec.paymentHash,
      });
      rec.invoice = inv.invoice;
      rec.mode = "live";
    } catch (e) {
      fiberError = e instanceof Error ? e.message : "Fiber node unreachable; invoice created in demo mode.";
    }
  }

  return json({
    invoice: { ...publicRecord(rec), claimCode: claimCodeFor(rec) },
    mode: rec.mode,
    fiberError,
  });
}
