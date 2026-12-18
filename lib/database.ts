import "server-only";
import { createClient, type Client } from "@libsql/client";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

let client: Client | undefined;
let initialized: Promise<void> | undefined;

export function database() {
  if (!client) {
    const url = process.env.LIBSQL_URL ?? `file:${resolve(".data/landed.db")}`;
    if (process.env.VERCEL && (!process.env.LIBSQL_URL || url.startsWith("file:"))) throw new Error("Configure a remote LIBSQL_URL for durable hosted storage.");
    if (url.startsWith("file:") && url !== "file::memory:") mkdirSync(dirname(url.slice(5)), { recursive: true, mode: 0o700 });
    client = createClient({ url, authToken: process.env.LIBSQL_AUTH_TOKEN });
  }
  return client;
}

export async function readyDatabase() {
  const db = database();
  initialized ??= db.batch([
    "CREATE TABLE IF NOT EXISTS records (id TEXT PRIMARY KEY, kind TEXT NOT NULL, owner TEXT NOT NULL, status TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL)",
    "CREATE INDEX IF NOT EXISTS records_owner_kind ON records(owner,kind)",
    "CREATE TABLE IF NOT EXISTS budgets (id TEXT PRIMARY KEY, amount INTEGER NOT NULL)",
  ], "write").then(() => undefined).catch(e => { initialized = undefined; throw e; });
  await initialized;
  return db;
}

export type Stored = { id: string; owner: string; status: string };

export async function insertRecord<T extends Stored>(kind: string, record: T) {
  const db = await readyDatabase();
  await db.execute({ sql: "INSERT INTO records(id,kind,owner,status,data) VALUES (?,?,?,?,?)", args: [record.id, kind, record.owner, record.status, JSON.stringify(record)] });
  return record;
}

export async function readRecord<T>(id: string, kind: string): Promise<T | null> {
  const db = await readyDatabase();
  const result = await db.execute({ sql: "SELECT data FROM records WHERE id=? AND kind=?", args: [id, kind] });
  return result.rows[0] ? JSON.parse(String(result.rows[0].data)) as T : null;
}

export async function listRecords<T>(kind: string, owner?: string): Promise<T[]> {
  const db = await readyDatabase();
  const result = await db.execute({ sql: `SELECT data FROM records WHERE kind=?${owner === undefined ? "" : " AND owner=?"} ORDER BY rowid DESC LIMIT 500`, args: owner === undefined ? [kind] : [kind, owner] });
  return result.rows.map(row => JSON.parse(String(row.data)) as T);
}

export async function changeRecord<T extends Stored>(id: string, kind: string, update: (record: T) => T): Promise<T> {
  const db = await readyDatabase();
  for (let attempt = 0; attempt < 8; attempt++) {
    const found = await db.execute({ sql: "SELECT data,revision FROM records WHERE id=? AND kind=?", args: [id, kind] });
    if (!found.rows[0]) throw new Error("Record not found.");
    const previous = JSON.parse(String(found.rows[0].data)) as T;
    const next = update(previous);
    const result = await db.execute({ sql: "UPDATE records SET data=?,status=?,revision=revision+1 WHERE id=? AND kind=? AND revision=?", args: [JSON.stringify(next), next.status, id, kind, Number(found.rows[0].revision)] });
    if (result.rowsAffected === 1) return next;
  }
  throw new Error("Another request is updating this record. Check status before retrying.");
}

export async function consumeBudget(id: string, amount: number, limit: number) {
  const db = await readyDatabase();
  const results = await db.batch([
    { sql: "INSERT INTO budgets(id,amount) VALUES (?,0) ON CONFLICT(id) DO NOTHING", args: [id] },
    { sql: "UPDATE budgets SET amount=amount+? WHERE id=? AND amount+?<=?", args: [amount, id, amount, limit] },
  ], "write");
  return results[1].rowsAffected === 1;
}
