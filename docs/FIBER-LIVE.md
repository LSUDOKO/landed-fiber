# Running live Fiber settlement (testnet)

The hosted UI runs in demo mode by default. For real testnet settlement you run two fnn nodes (receiver/LSP + payer) — the brief explicitly allows Fiber running locally with the video showing it. Exact node configuration follows the official Fiber documentation for fnn **v0.10.1**; this page is the Landed-side checklist.

## 1. Get fnn v0.10.1

```bash
mkdir -p ~/fiber && cd ~/fiber
gh release download v0.10.1 --repo nervosnetwork/fiber --pattern "fnn_v0.10.1-x86_64-linux-portable.tar.gz"
tar xzf fnn_v0.10.1-x86_64-linux-portable.tar.gz && ./fnn --help
```

## 2. Run two testnet nodes

Follow the official Fiber toolchain docs (linked from the hackathon announcement) to:
- configure each node for CKB testnet with its own wallet/data dir,
- start the receiver node (LSP side, accepts channels/invoices) and the payer node,
- note each node’s JSON-RPC URL (loopback; keep it private — never expose publicly).

## 3. Fund + connect

- Fund both wallets with testnet CKB from the **Nervos Pudge Faucet** (linked in the announcement).
- Connect payer → receiver as peers and open a channel with initial capacity (LSP peer details are in the official Fiber docs/community). Confirm with `list_channels` via your node tooling.

## 4. Wire Landed

```bash
# .env.local (never commit real keys; RPC URLs stay loopback/private)
FIBER_RPC_URL=http://127.0.0.1:<receiver-rpc-port>
FIBER_PAYER_RPC_URL=http://127.0.0.1:<payer-rpc-port>
pnpm dev
```

## 5. Verify

```bash
curl -s localhost:3000/api/fiber/node   # expect {"live": true, "mode": "live", node: {...}}
```

Then run the normal send flow: the invoice panel badge switches to **“Live Fiber testnet (real fnn invoice)”**, payment goes through `send_payment`, and the receiver’s claim calls `settle_invoice`.

## Notes

- Demo amounts map 1 USD = 1 testnet CKB (`lib/fiber/client.ts`). Production: stablecoin asset (RUSD) via the `currency` field in `new_invoice`.
- If a payment errors on camera: the UI says check status instead of re-paying — show that, it is a feature.
