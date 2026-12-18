#!/usr/bin/env node
/**
 * Print each fnn node's CKB funding address + testnet balance.
 * Needs @ckb-ccc/core:  npm i @ckb-ccc/core   (run from a tools dir, or set NODE_PATH)
 * Usage: FIBER_RPC_URL=http://127.0.0.1:8227 FIBER_PAYER_RPC_URL=http://127.0.0.1:8237 node scripts/fiber-addresses.mjs
 * Fund the printed addresses from the Nervos Pudge Faucet (testnet CKB).
 */
const { ccc } = await import("@ckb-ccc/core").catch(() => {
  console.error("Missing @ckb-ccc/core — install it first: npm i @ckb-ccc/core");
  process.exit(1);
});
const client = new ccc.ClientPublicTestnet();

const rpc = async (url, method) => {
  const r = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ id: 1, jsonrpc: "2.0", method, params: [{}] }),
  });
  return (await r.json()).result;
};

for (const [label, url] of [
  ["receiver", process.env.FIBER_RPC_URL],
  ["payer", process.env.FIBER_PAYER_RPC_URL ?? process.env.FIBER_RPC_URL],
]) {
  if (!url) continue;
  const info = await rpc(url, "node_info");
  const s = info.default_funding_lock_script;
  const script = { codeHash: s.code_hash, hashType: s.hash_type, args: s.args };
  const addr = (await ccc.Address.fromScript(script, client)).toString();
  const bal = Number(await client.getBalanceSingle(script)) / 1e8;
  console.log(`${label}: ${addr}  balance=${bal} CKB  pubkey=${String(info.pubkey).slice(0, 18)}…`);
}
