import "server-only";
import { ApiError, requireOwner } from "@/lib/api";
import { changeRecord, insertRecord, readRecord } from "@/lib/database";
import { capability, decrypt, digest, encrypt, sameSecret } from "@/lib/security";
import { getInvoice, invoicesForPool } from "./store";
import { createInvoice, reconcile, settleInvoice } from "./service";
export type Pool = { id: string; owner: string; status: "open" | "settling" | "settled"; title: string; fiat: string; target: number; claimHash: string; claimCipher: string; createdAt: number; contributions: { quoteId: string; name: string }[] };
export async function createPool(owner: string, args: { title: string; fiat: string; target: number }) {
  const token = capability();
  return insertRecord<Pool>("pool", { ...args, id: capability(), owner, status: "open", claimHash: digest(token), claimCipher: encrypt(token), createdAt: Date.now(), contributions: [] });
}
export async function requirePool(id: string) {
  const pool = await readRecord<Pool>(id, "pool");
  if (!pool) throw new ApiError("Pool not found.", 404);
  return pool;
}
export async function poolView(pool: Pool, owner: string) {
  const invoices = await Promise.all((await invoicesForPool(pool.id)).map(reconcile));
  const items = invoices.map(invoice => ({ paymentHash: invoice.id, name: pool.contributions.find(item => item.quoteId === invoice.quoteId)?.name ?? "Family", fiatAmount: invoice.fiatAmount, status: invoice.status, mode: invoice.mode, mine: invoice.owner === owner }));
  const total = items.filter(item => ["paid", "settling", "settled"].includes(item.status)).reduce((sum, item) => sum + item.fiatAmount, 0);
  const allSettled = items.length > 0 && items.every(item => ["settled", "cancelled", "expired", "failed"].includes(item.status));
  if (pool.status === "settling" && allSettled && items.some(item => item.status === "settled")) pool = await changeRecord<Pool>(pool.id, "pool", current => ({ ...current, status: "settled" }));
  return { id: pool.id, title: pool.title, fiat: pool.fiat, target: pool.target, status: pool.status, items, total, isOwner: pool.owner === owner, claimCode: pool.owner === owner ? decrypt(pool.claimCipher) : null, coordinated: true };
}
export async function contribute(poolId: string, owner: string, quoteId: string, name: string) {
  const pool = await requirePool(poolId);
  const { getLockedQuote } = await import("@/lib/quotes");
  const quote = await getLockedQuote(quoteId);
  if (!quote || quote.fiat !== pool.fiat) throw new ApiError("Contribution quote must match the pool currency.");
  requireOwner(quote, owner);
  const existing = quote.invoiceHash ? await getInvoice(quote.invoiceHash) : null;
  if (existing && existing.poolId !== poolId) throw new ApiError("This quote was already used for another transfer.", 409);
  if (!existing && (quote.status !== "locked" || quote.expiresAt <= Date.now())) throw new ApiError("Contribution quote is unavailable or expired.", 409);
  await changeRecord<Pool>(poolId, "pool", current => {
    if (current.status !== "open") throw new ApiError("Pool no longer accepts contributions.", 409);
    if (current.contributions.some(item => item.quoteId === quoteId)) return current;
    if (current.contributions.length >= 20) throw new ApiError("This pool has reached its contribution limit.", 409);
    return { ...current, contributions: [...current.contributions, { quoteId, name }] };
  });
  try { return await createInvoice(owner, quoteId, name, poolId); } catch (error) {
    const latest = await getLockedQuote(quoteId);
    if (latest?.status === "locked") await changeRecord<Pool>(poolId, "pool", current => current.status === "open" ? { ...current, contributions: current.contributions.filter(item => item.quoteId !== quoteId) } : current);
    throw error;
  }
}
export async function claimPool(id: string, code: string, owner: string) {
  let pool = await requirePool(id);
  if (!sameSecret(pool.claimHash, digest(code))) throw new ApiError("Invalid pool claim link.", 403);
  if (pool.status === "settled") return poolView(pool, owner);
  const invoices = await Promise.all((await invoicesForPool(id)).map(reconcile));
  const paid = invoices.filter(invoice => ["paid", "settling", "settled"].includes(invoice.status));
  if (paid.reduce((sum, invoice) => sum + invoice.fiatAmount, 0) < pool.target) throw new ApiError("The funded target has not been reached.", 409);
  if (invoices.some(invoice => ["created", "submitting", "cancelling", "refund_pending"].includes(invoice.status)) || invoices.length < pool.contributions.length) throw new ApiError("Finish or cancel pending contributions before settling the pool.", 409);
  pool = await changeRecord<Pool>(id, "pool", current => {
    if (current.contributions.length !== pool.contributions.length) throw new ApiError("A contribution was just added. Refresh before settling.", 409);
    return { ...current, status: current.status === "settled" ? "settled" : "settling" };
  });
  for (const invoice of paid) await settleInvoice(invoice);
  return poolView(pool, owner);
}
