import { beforeAll, describe, expect, it, vi } from "vitest";
import { lockQuote } from "@/lib/quotes";
import { createInvoice, payInvoice, cancelInvoice, settleInvoice } from "@/lib/fiber/service";
import { claimCodeFor, getInvoice, invoiceForClaim, publicRecord, updateInvoice } from "@/lib/fiber/store";
beforeAll(() => { vi.stubEnv("LIBSQL_URL", "file::memory:"); vi.stubEnv("LANDED_SECRET", "c".repeat(64)); vi.stubEnv("LANDED_TEST_FIXTURES", "1"); });
const request = new Request("http://localhost:3000/api/fiber/invoices/pay");
async function invoice() { const quote = await lockQuote("alice", { fiat: "INR", senderCurrency: "USD", amount: "1" }); return createInvoice("alice", quote.id, "नमस्ते"); }
describe("hold invoice lifecycle", () => {
  it("cannot claim an unpaid invoice", async () => { await expect(settleInvoice(await invoice())).rejects.toThrow(/not received/); });
  it("rejects tampered or fabricated capabilities", async () => { const record = await invoice(); expect((await invoiceForClaim(claimCodeFor(record))).id).toBe(record.id); await expect(invoiceForClaim(`${record.id}.${"a".repeat(43)}`)).rejects.toThrow(); await expect(invoiceForClaim(Buffer.from(JSON.stringify({ h: record.id, amt: 999999 })).toString("base64url"))).rejects.toThrow(); });
  it("cannot pay or claim a cancelled invoice", async () => { const record = await invoice(); expect((await cancelInvoice(record.id, "alice")).status).toBe("cancelled"); await expect(payInvoice(record.id, "alice", request)).rejects.toThrow(); await expect(settleInvoice((await getInvoice(record.id))!)).rejects.toThrow(); });
  it("cannot revive an expired invoice by repeated claims", async () => { const record = await invoice(); await updateInvoice(record.id, current => ({ ...current, expiresAt: 1 })); await expect(settleInvoice((await getInvoice(record.id))!)).rejects.toThrow(); await expect(settleInvoice((await getInvoice(record.id))!)).rejects.toThrow(); expect((await getInvoice(record.id))!.status).toBe("expired"); });
  it("requires ownership to pay or cancel", async () => { const record = await invoice(); await expect(payInvoice(record.id, "bob", request)).rejects.toThrow(/another sender/); await expect(cancelInvoice(record.id, "bob")).rejects.toThrow(/another sender/); });
  it("makes repeated payments and settlement idempotent", async () => { const record = await invoice(); await payInvoice(record.id, "alice", request); await payInvoice(record.id, "alice", request); const settled = await settleInvoice((await getInvoice(record.id))!); const repeat = await settleInvoice(settled); expect(repeat.status).toBe("settled"); expect(repeat.events.filter(event => event.status === "settled")).toHaveLength(1); expect(repeat.paidAt).toBe(settled.paidAt); });
  it("does not expose encrypted secrets or owner in receipts", async () => { const record = await invoice(); const safe = publicRecord(record); expect(safe).not.toHaveProperty("preimageCipher"); expect(safe).not.toHaveProperty("claimHash"); expect(safe).not.toHaveProperty("owner"); });
  it("reuses an invoice for the same server quote", async () => { const record = await invoice(); expect((await createInvoice("alice", record.quoteId, null)).id).toBe(record.id); });
  it("preserves funded holds when their quote expires", async () => { const record = await invoice(); await payInvoice(record.id, "alice", request); await updateInvoice(record.id, current => ({ ...current, expiresAt: 1 })); expect((await settleInvoice((await getInvoice(record.id))!)).status).toBe("settled"); });
});
