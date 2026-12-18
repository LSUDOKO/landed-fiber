import "server-only";
import type { Asset } from "./assets";
const RPC_URL = process.env.FIBER_RPC_URL ?? "";
const PAYER_RPC_URL = process.env.FIBER_PAYER_RPC_URL ?? "";
export const fiberLive = process.env.FIBER_MODE === "live" || (!!RPC_URL && process.env.FIBER_MODE !== "demo");
export const SHANNONS_PER_CKB = 100_000_000n;
const with0x = (hash: string) => hash.startsWith("0x") ? hash : `0x${hash}`;
export type FiberInvoice = { invoice: string; invoice_address?: string };
export class FiberRpc {
  private id = 0;
  constructor(private readonly url: string) {}
  async call<T>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    const result = await fetch(this.url, { method: "POST", headers: { "content-type": "application/json", ...(process.env.FIBER_RPC_TOKEN ? { authorization: `Bearer ${process.env.FIBER_RPC_TOKEN}` } : {}) }, body: JSON.stringify({ jsonrpc: "2.0", id: ++this.id, method, params: [params] }), signal: AbortSignal.timeout(10_000), cache: "no-store" });
    if (!result.ok) throw new Error("Fiber RPC transport failed.");
    const data = await result.json() as { result?: T; error?: { message?: string; data?: unknown } };
    if (data.error) throw new Error(/still open/i.test(JSON.stringify(data.error)) ? "Invoice is still open" : "Fiber RPC rejected the request.");
    if (data.result === undefined) throw new Error("Invalid Fiber RPC response.");
    return data.result;
  }
  nodeInfo() { return this.call<Record<string, unknown>>("node_info"); }
  listChannels() { return this.call<{ channels: Record<string, unknown>[] }>("list_channels"); }
  newInvoice(args: { amount: bigint; description: string; paymentHash: string; asset: Asset }) {
    return this.call<FiberInvoice>("new_invoice", { amount: `0x${args.amount.toString(16)}`, currency: "Fibt", description: args.description.slice(0, 200), expiry: "0xe10", payment_hash: with0x(args.paymentHash), ...(args.asset.script ? { udt_type_script: args.asset.script } : {}) }).then(result => ({ ...result, invoice: result.invoice_address ?? result.invoice }));
  }
  getInvoice(hash: string) { return this.call<Record<string, unknown>>("get_invoice", { payment_hash: with0x(hash) }); }
  settleInvoice(hash: string, preimage: string) { return this.call<unknown>("settle_invoice", { payment_hash: with0x(hash), payment_preimage: with0x(preimage) }); }
  cancelInvoice(hash: string) { return this.call<unknown>("cancel_invoice", { payment_hash: with0x(hash) }); }
  sendPayment(invoice: string) { return this.call<Record<string, unknown>>("send_payment", { invoice }); }
  sendKeysend(target: string, amount: bigint, asset: Asset) { return this.call<{ payment_hash?: string; status?: string }>("send_payment", { target_pubkey: target, amount: `0x${amount.toString(16)}`, keysend: true, ...(asset.script ? { udt_type_script: asset.script } : {}) }); }
  getPayment(hash: string) { return this.call<Record<string, unknown>>("get_payment", { payment_hash: with0x(hash) }); }
}
export const fiberReceiver = () => RPC_URL ? new FiberRpc(RPC_URL) : null;
export const fiberPayer = () => PAYER_RPC_URL ? new FiberRpc(PAYER_RPC_URL) : null;
