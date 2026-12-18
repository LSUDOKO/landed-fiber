import { beforeAll, describe, expect, it, vi } from "vitest";
import { createPool, contribute, claimPool, poolView } from "@/lib/fiber/pools";
import { lockQuote } from "@/lib/quotes";
import { createInvoice, payInvoice } from "@/lib/fiber/service";
import { claimCodeFor, invoiceForClaim } from "@/lib/fiber/store";
beforeAll(() => { vi.stubEnv("LIBSQL_URL", "file::memory:"); vi.stubEnv("LANDED_SECRET", "e".repeat(64)); vi.stubEnv("LANDED_TEST_FIXTURES", "1"); });
const req = new Request("http://localhost:3000/api/pay");
describe("shared pool settlement", () => {
  it("counts only funded distinct contributions across owners", async () => {
    const pool = await createPool("parent", { title: "Family", fiat: "INR", target: 100 });
    const code = (await poolView(pool, "parent")).claimCode!;
    const first = await contribute(pool.id, "alice", (await lockQuote("alice", { fiat: "INR", senderCurrency: "USD", amount: "1" })).id, "Alice");
    const second = await contribute(pool.id, "bob", (await lockQuote("bob", { fiat: "INR", senderCurrency: "USD", amount: "1" })).id, "Bob");
    expect(first.id).not.toBe(second.id); expect((await poolView(pool, "visitor")).total).toBe(0); expect((await poolView(pool, "visitor")).claimCode).toBeNull();
    await expect(claimPool(pool.id, code, "recipient")).rejects.toThrow(/not been reached/);
    await payInvoice(first.id, "alice", req); await payInvoice(second.id, "bob", req);
    await expect(invoiceForClaim(claimCodeFor(first))).rejects.toThrow(/family pool/);
    const result = await claimPool(pool.id, code, "recipient"); expect(result.status).toBe("settled"); expect(result.items.every(item => item.status === "settled")).toBe(true);
    expect((await claimPool(pool.id, code, "recipient")).status).toBe("settled");
  });
  it("does not reserve membership for a quote used by another transfer", async () => { const pool = await createPool("parent", { title: "Family", fiat: "INR", target: 1 }); const quote = await lockQuote("alice", { fiat: "INR", senderCurrency: "USD", amount: "1" }); await createInvoice("alice", quote.id, "standalone"); await expect(contribute(pool.id, "alice", quote.id, "Alice")).rejects.toThrow(/another transfer/); expect((await poolView(pool, "parent")).items).toHaveLength(0); });
  it("rejects a wrong recipient token", async () => { const pool = await createPool("parent", { title: "Family", fiat: "INR", target: 1 }); await expect(claimPool(pool.id, "forged", "visitor")).rejects.toThrow(/Invalid/); });
});
