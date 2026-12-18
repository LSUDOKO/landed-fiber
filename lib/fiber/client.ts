import "server-only";

/**
 * Minimal Fiber (fnn) JSON-RPC client.
 *
 * Live mode is on when FIBER_RPC_URL is set (e.g. http://127.0.0.1:8227 for a
 * local fnn node). Without it the app runs in clearly-labelled demo mode and
 * no RPC calls are made. Params are array-wrapped, per fnn convention.
 */
const RPC_URL = process.env.FIBER_RPC_URL ?? "";
const PAYER_RPC_URL = process.env.FIBER_PAYER_RPC_URL ?? RPC_URL;

export const fiberLive = RPC_URL.length > 0;

export type FiberInvoice = {
  /** Payable invoice string (fnn returns it as `invoice_address`). */
  invoice: string;
  payment_hash?: string;
  amount?: string;
  currency?: string;
  expire_at?: number;
  status?: string;
};

/** fnn accepts payment hashes as 0x-prefixed hex; our store keeps them bare. */
const with0x = (h: string) => (h.startsWith("0x") ? h : "0x" + h);

class FiberRpc {
  #id = 0;
  constructor(private url: string) {}

  async call<T>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    const res = await fetch(this.url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: ++this.#id, method, params: [params] }),
      signal: AbortSignal.timeout(10_000),
    });
    const out = (await res.json()) as { result?: T; error?: unknown };
    if (out.error) throw new Error(`${method}: ${JSON.stringify(out.error)}`);
    return out.result as T;
  }

  nodeInfo() {
    return this.call<Record<string, unknown>>("node_info");
  }
  listChannels() {
    return this.call<unknown>("list_channels");
  }
  newInvoice(args: { amountShannons: bigint; description: string; expirySecs?: number; paymentHash?: string | null }) {
    const p: Record<string, unknown> = {
      amount: "0x" + args.amountShannons.toString(16),
      currency: "Fibt",
      description: args.description.slice(0, 200),
      expiry: "0x" + BigInt(args.expirySecs ?? 3600).toString(16),
    };
    if (args.paymentHash) p.payment_hash = with0x(args.paymentHash);
    return this.call<FiberInvoice & { invoice_address?: string }>("new_invoice", p).then((r) => ({
      ...r,
      invoice: r.invoice_address ?? r.invoice,
    }));
  }
  getInvoice(paymentHash: string) {
    return this.call<Record<string, unknown>>("get_invoice", { payment_hash: with0x(paymentHash) });
  }
  settleInvoice(paymentHash: string, preimageHex: string) {
    return this.call<unknown>("settle_invoice", {
      payment_hash: with0x(paymentHash),
      payment_preimage: preimageHex,
    });
  }
  cancelInvoice(paymentHash: string) {
    return this.call<unknown>("cancel_invoice", { payment_hash: with0x(paymentHash) });
  }
  sendPayment(invoice: string) {
    return this.call<Record<string, unknown>>("send_payment", { invoice });
  }
  /** Keysend: invoice-free payment to a pubkey (tips/instant sends). */
  sendKeysend(targetPubkey: string, amountShannons: bigint) {
    return this.call<{ payment_hash?: string; status?: string }>("send_payment", {
      target_pubkey: targetPubkey,
      amount: "0x" + amountShannons.toString(16),
      keysend: true,
    });
  }
  getPayment(paymentHash: string) {
    return this.call<Record<string, unknown>>("get_payment", { payment_hash: with0x(paymentHash) });
  }
}

let receiver: FiberRpc | null = null;
let payer: FiberRpc | null = null;

/** RPC client for the receiver/LSP node that holds invoices. */
export function fiberReceiver(): FiberRpc | null {
  if (!RPC_URL) return null;
  receiver ??= new FiberRpc(RPC_URL);
  return receiver;
}

/** RPC client for the sender node that pays invoices (defaults to the same node in demo setups). */
export function fiberPayer(): FiberRpc | null {
  if (!PAYER_RPC_URL) return null;
  payer ??= new FiberRpc(PAYER_RPC_URL);
  return payer;
}

export const SHANNONS_PER_CKB = 100_000_000n;

/** Demo mapping: 1 USD of value = 1 testnet CKB. Production settles a stablecoin asset (e.g. RUSD). */
export function usdToShannons(usd: number): bigint {
  return BigInt(Math.round(usd * 1e8));
}
