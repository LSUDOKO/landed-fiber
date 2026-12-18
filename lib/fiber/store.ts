import { randomBytes } from "node:crypto";
import { ckbHash, toHex } from "./ckbHash";

/**
 * Hold-invoice records for Landed transfers.
 *
 * The receiver holds a Fiber invoice keyed by payment_hash. The preimage is
 * generated here, kept server-side only, and used to settle the invoice when
 * the receiver claims. Until settlement the funds stay locked in the hold
 * invoice; at expiry the record is refundable.
 *
 * Storage is an in-memory map for the hackathon demo (single-process fnn
 * setup). The claim code carries the public payload (amounts + hash), so a
 * claim still works after a server restart in demo mode; in live mode the
 * invoice must exist on the receiver node.
 */
export type InvoiceStatus = "held" | "paid" | "settled" | "expired" | "refunded";

export type InvoiceRecord = {
  paymentHash: string;
  preimage: string; // server-only secret, never serialised to the client
  invoice: string | null; // live fnn invoice string, when available
  mode: "live" | "demo";
  fiat: string;
  /** Sender's total debit in USD value (includes Landed's 0.75% fee). */
  usdAmount: number;
  /** Exact fiat the receiver gets at claim. */
  fiatAmount: number;
  rate: number;
  senderCurrency: string;
  kind: "send" | "request" | "pool";
  note: string | null;
  status: InvoiceStatus;
  createdAt: number;
  expiresAt: number;
  paidAt: number | null;
  settledAt: number | null;
  settledSecs: number | null;
};

export type ClaimPayload = {
  v: 1;
  h: string; // payment_hash
  fiat: string;
  amt: number; // fiat receiver gets
  usd: number;
  rate: number;
  exp: number; // expiry epoch ms
  note: string | null;
};

type GlobalStore = { __landedFiberInvoices?: Map<string, InvoiceRecord> };
const g = globalThis as GlobalStore;
g.__landedFiberInvoices ??= new Map();
export const invoices = g.__landedFiberInvoices;

export function newInvoiceRecord(args: {
  fiat: string;
  usdAmount: number;
  fiatAmount: number;
  rate: number;
  senderCurrency: string;
  kind?: InvoiceRecord["kind"];
  note?: string | null;
  mode: "live" | "demo";
  invoice?: string | null;
  expiryMins?: number;
}): InvoiceRecord {
  const preimage = randomBytes(32).toString("hex");
  // Fiber hold invoices key on the CKB hash (blake2b-256, person "ckb-default-hash"), not sha256.
  const paymentHash = toHex(ckbHash(Buffer.from(preimage, "hex")));
  const now = Date.now();
  const rec: InvoiceRecord = {
    paymentHash,
    preimage,
    invoice: args.invoice ?? null,
    mode: args.mode,
    fiat: args.fiat.toUpperCase(),
    usdAmount: args.usdAmount,
    fiatAmount: args.fiatAmount,
    rate: args.rate,
    senderCurrency: args.senderCurrency.toUpperCase(),
    kind: args.kind ?? "send",
    note: args.note ?? null,
    status: "held",
    createdAt: now,
    expiresAt: now + (args.expiryMins ?? 60) * 60_000,
    paidAt: null,
    settledAt: null,
    settledSecs: null,
  };
  invoices.set(paymentHash, rec);
  return rec;
}

export function getInvoice(paymentHash: string): InvoiceRecord | null {
  const rec = invoices.get(paymentHash) ?? null;
  if (rec && rec.status === "held" && Date.now() > rec.expiresAt) rec.status = "expired";
  return rec;
}

/** Public view: everything except the preimage secret. */
export function publicRecord(rec: InvoiceRecord) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- preimage is intentionally stripped
  const { preimage: _secret, ...pub } = rec;
  return pub;
}

export function encodeClaimCode(payload: ClaimPayload): string {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

export function claimCodeFor(rec: InvoiceRecord): string {
  return encodeClaimCode({
    v: 1,
    h: rec.paymentHash,
    fiat: rec.fiat,
    amt: rec.fiatAmount,
    usd: rec.usdAmount,
    rate: rec.rate,
    exp: rec.expiresAt,
    note: rec.note,
  });
}

export function decodeClaimCode(code: string): ClaimPayload | null {
  try {
    const raw = Buffer.from(code.trim(), "base64url").toString("utf8");
    const p = JSON.parse(raw) as ClaimPayload;
    if (p.v !== 1 || typeof p.h !== "string" || typeof p.amt !== "number" || typeof p.fiat !== "string") return null;
    return p;
  } catch {
    return null;
  }
}

/** Rebuild a demo-mode record from a claim code after a server restart. */
export function recordFromPayload(p: ClaimPayload, senderCurrency = "USD"): InvoiceRecord {
  const existing = invoices.get(p.h);
  if (existing) return existing;
  const rec: InvoiceRecord = {
    paymentHash: p.h,
    preimage: "",
    invoice: null,
    mode: "demo",
    fiat: p.fiat.toUpperCase(),
    usdAmount: p.usd,
    fiatAmount: p.amt,
    rate: p.rate,
    senderCurrency,
    kind: "send",
    note: p.note,
    status: Date.now() > p.exp ? "expired" : "held",
    createdAt: Date.now(),
    expiresAt: p.exp,
    paidAt: null,
    settledAt: null,
    settledSecs: null,
  };
  invoices.set(p.h, rec);
  return rec;
}
