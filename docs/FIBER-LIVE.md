# Running live Fiber settlement on testnet

## Existing nodes

Use independent receiver and payer fnn v0.10.1 nodes. Keep RPC private, keys outside this repository and existing channels intact. `scripts/fiber-setup.sh` contains the original two-node setup; inspect it before using it on an existing installation. Fund wallets with testnet CKB and confirm a ChannelReady channel using your node tooling.

## Configure Landed

Run `pnpm setup:local` only to create a missing private local demo configuration; it preserves existing `.env`/`.env.local` files and reuses an existing development encryption key. For live testing set:

```dotenv
FIBER_MODE=live
FIBER_RPC_URL=http://127.0.0.1:8227
FIBER_PAYER_RPC_URL=http://127.0.0.1:8237
FIBER_ASSET=CKB
LIBSQL_URL=file:.data/landed.db
```

Use a stable private `LANDED_SECRET` (32 random bytes encoded as 64 hex characters). Development can generate a reusable local key, but production requires explicit configuration. Start `pnpm dev`, then check `/api/fiber/node` for `ready`, persistent storage, and matching asset channels. Receiver capacity must cover the invoice; operator payer capacity must cover a send.

```bash
BASE_URL=http://localhost:3000 SMOKE_USD=0.10 pnpm fiber:smoke
```

The smoke test uses a server quote, rejects an unpaid claim, pays once, waits for confirmed settlement and checks sanitized receipts. It makes a small testnet payment; do not run it against an unapproved mainnet environment.

## Wallet and operator payments

The send screen displays the actual invoice string and QR. A separate Fiber wallet can pay it; status polling detects receiver Received without an operator send. Local development permits the test payer. Public or production operator payments require `FIBER_PAYER_ACCESS_KEY` and conservative per-send/daily budgets. Authorized operators can enter the key in the password field; it is sent only in a request header and is not saved to browser storage or URLs. Never hard-code that key into browser bundles. `FIBER_PAYER_RPC_URL` no longer defaults to the receiver URL.

## xUDT / RUSD

Keep invoice currency `Fibt` on testnet. Set `FIBER_ASSET`, actual `FIBER_ASSET_DECIMALS` and `FIBER_ASSET_TYPE_SCRIPT` (JSON fields `code_hash`, `hash_type`, `args`). Both payment sides need a funded channel with the exact matching type script; a node whitelist alone is not evidence. Invoices and keysend include the token script and scaled units. Until such a channel is funded and tested, RUSD support remains configured capability rather than verified settlement.

CKB invoices use a disclosed 1 USD-equivalent = 1 CKB test mapping. No conversion trade, stablecoin redemption or bank payout occurs.

## Timeouts and recovery

Quote reservation lasts 15 minutes; the unpaid invoice expires after 60 minutes. The held TLC deadline comes from node evidence and can be much longer. Unknown timeout means unknown refund timing. Refund confirmation requires receiver expiry/cancellation and observed payer failure; external-wallet users must inspect their own payer. Paid holds survive quote expiry and application restarts when the database and encryption key are preserved.

Schedule protected `GET /api/fiber/reconcile` and `GET /api/alerts/check` with `Authorization: Bearer <CRON_SECRET>`. No scheduler is provisioned merely by setting the secret. Optional HTTPS webhook delivery uses at-least-once retries and alert-ID deduplication.

## Hosting

Vercel needs a remote `LIBSQL_URL`, its auth token and a persistent `LANDED_SECRET`. It cannot reach these loopback RPC URLs. Either co-host the application with the nodes or configure authenticated private connectivity from the hosting environment. Do not publish unauthenticated fnn RPC. Check production readiness after configuring services and redeploying; a Git push alone does not prove deployment works.
