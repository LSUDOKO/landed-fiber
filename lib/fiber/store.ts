import "server-only";
import { randomBytes } from "node:crypto";
import { ckbHash, toHex } from "./ckbHash";
import { insertRecord, readRecord, changeRecord, listRecords, readyDatabase } from "@/lib/database";
import { capability, decrypt, digest, encrypt, sameSecret } from "@/lib/security";
import { ApiError } from "@/lib/api";

export type InvoiceStatus = "created" | "submitting" | "cancelling" | "paid" | "settling" | "settled" | "cancelled" | "expired" | "refund_pending" | "refunded" | "failed";
export type InvoiceRecord = {
  id: string; owner: string; paymentHash: string; preimageCipher: string; claimCipher: string; claimHash: string;
  invoice: string | null; mode: "live" | "demo"; fiat: string; usdAmount: number; usdCents: number;
  fiatAmount: number; rate: number; senderCurrency: string; senderAmount: number; feeCents: number;
  asset: string; assetAmount: string; quoteId: string; kind: "send" | "request" | "pool"; poolId: string | null;
  note: string | null; status: InvoiceStatus; createdAt: number; expiresAt: number; paymentDeadline: number | null;
  paidAt: number | null; settledAt: number | null; settledSecs: number | null; fee: string | null;
  receiverStatus: string | null; payerStatus: string | null; reconciledAt?: number; events: { at: number; status: string }[];
};

export async function newInvoiceRecord(args: Omit<InvoiceRecord, "id" | "paymentHash" | "preimageCipher" | "claimCipher" | "claimHash" | "status" | "createdAt" | "paidAt" | "settledAt" | "settledSecs" | "fee" | "receiverStatus" | "payerStatus" | "events">) {
  const preimage = randomBytes(32).toString("hex");
  const hash = toHex(ckbHash(Buffer.from(preimage, "hex")));
  const token = capability();
  const record: InvoiceRecord = { ...args, id: hash, paymentHash: hash, preimageCipher: encrypt(preimage), claimCipher: encrypt(token), claimHash: digest(token), status: "created", createdAt: Date.now(), paidAt: null, settledAt: null, settledSecs: null, fee: null, receiverStatus: null, payerStatus: null, events: [{ at: Date.now(), status: "created" }] };
  await insertRecord("invoice", record);
  return record;
}
export const getInvoice = (hash: string) => readRecord<InvoiceRecord>(hash, "invoice");
export const listInvoices = (owner?: string) => listRecords<InvoiceRecord>("invoice", owner);
export async function invoicesForPool(poolId: string) {
  const db = await readyDatabase();
  const result = await db.execute({ sql: "SELECT data FROM records WHERE kind='invoice' AND json_extract(data,'$.poolId')=? ORDER BY rowid", args: [poolId] });
  return result.rows.map(row => JSON.parse(String(row.data)) as InvoiceRecord);
}
export async function activeInvoices() {
  const db = await readyDatabase();
  const result = await db.execute("SELECT data FROM records WHERE kind='invoice' AND status NOT IN ('settled','cancelled','refunded','failed') ORDER BY COALESCE(json_extract(data,'$.reconciledAt'),0),rowid LIMIT 500");
  return result.rows.map(row => JSON.parse(String(row.data)) as InvoiceRecord);
}
export const updateInvoice = (hash: string, update: (record: InvoiceRecord) => InvoiceRecord) => changeRecord(hash, "invoice", update);
export function changeStatus(record: InvoiceRecord, status: InvoiceStatus, extra: Partial<InvoiceRecord> = {}): InvoiceRecord {
  return { ...record, ...extra, status, events: status === record.status ? record.events : [...record.events, { at: Date.now(), status }].slice(-100) };
}
export function publicRecord(record: InvoiceRecord) {
  const { owner, preimageCipher, claimCipher, claimHash, ...publicData } = record;
  void owner; void preimageCipher; void claimCipher; void claimHash;
  return publicData;
}
export const claimCodeFor = (record: InvoiceRecord) => `${record.paymentHash}.${decrypt(record.claimCipher)}`;
export async function invoiceForClaim(code: string) {
  if (!/^[a-f\d]{64}\.[\w-]{43}$/.test(code)) throw new ApiError("Invalid claim code.");
  const [hash, token] = code.split(".");
  const record = await getInvoice(hash);
  if (!record || !sameSecret(record.claimHash, digest(token))) throw new ApiError("Claim not found or access denied.", 404);
  if (record.poolId) throw new ApiError("This contribution is settled through its family pool.", 409);
  return record;
}
