import { beforeAll, describe, expect, it, vi } from "vitest";
import { sendTip, publicTip } from "@/lib/fiber/keysend";
import { listRecords } from "@/lib/database";
beforeAll(() => { vi.stubEnv("LIBSQL_URL", "file::memory:"); vi.stubEnv("LANDED_SECRET", "b".repeat(64)); vi.stubEnv("FIBER_MODE", "demo"); });
const req = new Request("http://localhost:3000/tip");
describe("durable keysend idempotency", () => {
  it("keeps a single receipt when a payment key is repeated", async () => { const first = await sendTip("alice", "0.10", "one", req); const repeated = await sendTip("alice", "0.10", "one", req); expect(repeated.id).toBe(first.id); expect(first.status).toBe("SimulatedSuccess"); expect(await listRecords("tip", "alice")).toHaveLength(1); });
  it("rejects a changed amount for the same payment key", async () => { await sendTip("alice", "0.10", "two", req); await expect(sendTip("alice", "0.20", "two", req)).rejects.toThrow(/different amount/); });
  it("isolates the same key across owners", async () => { const a = await sendTip("alice", "0.10", "shared", req); const b = await sendTip("bob", "0.10", "shared", req); expect(a.id).not.toBe(b.id); expect(publicTip(a)).not.toHaveProperty("owner"); });
  it("does not create a receipt for malformed amounts", async () => { await expect(sendTip("invalid", "0.001", "bad", req)).rejects.toThrow(); expect(await listRecords("tip", "invalid")).toHaveLength(0); });
});
