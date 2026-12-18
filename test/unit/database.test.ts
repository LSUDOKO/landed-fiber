import { beforeAll, describe, expect, it, vi } from "vitest";
import { changeRecord, consumeBudget, insertRecord, listRecords, readRecord, readyDatabase } from "@/lib/database";
import { activeInvoices, invoicesForPool } from "@/lib/fiber/store";
beforeAll(() => vi.stubEnv("LIBSQL_URL", "file::memory:"));
describe("durable record repository", () => {
  it("scopes records by kind and owner", async () => { await insertRecord("test", { id: "one", owner: "alice", status: "new" }); expect(await readRecord("one", "other")).toBeNull(); expect(await listRecords("test", "bob")).toEqual([]); expect(await listRecords("test", "alice")).toHaveLength(1); });
  it("does not lose concurrent atomic revisions", async () => { await insertRecord("test", { id: "counter", owner: "alice", status: "new", count: 0 }); await Promise.all(Array.from({ length: 4 }, () => changeRecord<{ id: string; owner: string; status: string; count: number }>("counter", "test", current => ({ ...current, count: current.count + 1 })))); expect(await readRecord("counter", "test")).toMatchObject({ count: 4 }); });
  it("rotates reconciliation batches and retains old pool invoices", async () => {
    const db = await readyDatabase();
    const records = [{ id: "old-pool", owner: "worker", status: "settled", poolId: "family" }, ...Array.from({ length: 501 }, (_, index) => ({ id: `batch-${index}`, owner: "worker", status: "created" }))];
    await db.batch(records.map(record => ({ sql: "INSERT INTO records(id,kind,owner,status,data) VALUES (?,'invoice',?,?,?)", args: [record.id, record.owner, record.status, JSON.stringify(record)] })), "write");
    expect(await invoicesForPool("family")).toHaveLength(1);
    const first = await activeInvoices();
    expect(first).toHaveLength(500);
    expect(first.some(record => record.status === "settled")).toBe(false);
    await db.batch(first.map(record => ({ sql: "UPDATE records SET data=json_set(data,'$.reconciledAt',42) WHERE id=? AND kind='invoice'", args: [record.id] })), "write");
    expect((await activeInvoices())[0].id).toBe("batch-500");
  });
  it("enforces a shared spending limit atomically", async () => { const results = await Promise.all(Array.from({ length: 10 }, () => consumeBudget("limited", 10, 50))); expect(results.filter(Boolean)).toHaveLength(5); expect(await consumeBudget("limited", 1, 50)).toBe(false); });
});
