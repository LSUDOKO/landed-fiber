# Architecture

## Boundaries

Landed is a Next.js testnet prototype. CoinGecko quotes are indicative market references, not executable exchange orders. There is no bank/UPI payout provider. The operator controls the receiver node. Demo mode never moves funds; live mode fails closed on missing storage, asset channels or RPC.

## Transfer path

1. A signed HttpOnly SameSite sender cookie establishes ownership; mutation requests require same-origin JSON and an application header.
2. The server converts the sender currency and persists a 15-minute quote. Exact targets round upward after the quoted 0.75% fee. Unknown withdrawal/trading fees remain disclosed.
3. The server consumes the owned quote once, generates a random preimage, and derives its personalized Blake2b CKB payment hash. It persists encrypted secrets before requesting a Fiber hold invoice.
4. A wallet pays the displayed invoice, or an authorized, budget-limited operator payer sends once. Receiver `Received` confirms a held payment; RPC acceptance alone does not.
5. A secret claim capability authorizes `settle_invoice`. Receiver `Paid` confirms settlement. Receipts expose normalized statuses, fees and timestamps, never raw RPC preimages.

## Payment states

| State | Meaning |
|---|---|
| created | Unpaid invoice; creation alone locks no funds |
| submitting | Operator send reserved or outcome uncertain; no blind resend |
| cancelling | Cancellation reserved; wait for node confirmation |
| paid | Receiver observed a held payment |
| settling | Preimage release requested; settlement not yet confirmed |
| settled | Receiver Paid observed, or explicitly simulated demo settlement |
| expired | Unpaid invoice creation window expired; not a refund |
| cancelled | Unpaid cancellation confirmed |
| refund_pending | Held-payment timeout observed; refund not yet confirmed |
| refunded | Receiver expired/cancelled and configured payer failure observed |
| failed | Live invoice creation failed; no simulated substitute |

The 15-minute quote reservation, 60-minute unpaid invoice expiry and node-observed TLC timeout are separate. A paid hold survives quote expiry. External wallets own their refund evidence when the operator payer cannot observe it.

## Persistence and secrets

`@libsql/client` stores JSON financial records with SQL revision-based compare-and-swap updates and persistent request/spending budgets. Development uses `.data/landed.db`; Vercel requires remote libSQL and a stable 64-hex-character `LANDED_SECRET`. Local development keys are private and reusable across restarts. Preimages and recoverable claim tokens use AES-256-GCM; claim authorization compares token hashes in constant time. Losing the encryption key makes outstanding holds unclaimable through this application; preserve and back up database and key together.

Recent sender history is limited to 500 records. Pools query their invoices directly, independent of global history. Reconciliation rotates through oldest-checked batches of 500 non-terminal records, recording each attempt before RPC so unreachable old invoices do not starve newer payments. Operator spending reservations are conservative and are not automatically reimbursed on uncertain outcomes.

## Other flows

- Keysend persists an owner-scoped idempotency key before sending. Unknown outcomes never trigger an automatic resend. Tips target the operator receiver, not a personal recipient account.
- Pools are shared across browsers. Every contribution has its own invoice and owner. Only received funds count. A secret recipient link coordinates settlement after the target is funded and pending contributions finish or cancel. This is not protocol-atomic; partial settlement remains visible and retryable.
- Alerts persist subscriptions and one-time hits. The in-app inbox works without a third-party provider. Checks rotate through oldest-checked batches of 500; webhook runs rotate through ten pending deliveries with five-second timeouts. Protected scheduled checks can run with the browser closed; HTTPS webhooks deliver at least once, so consumers should deduplicate by alert ID.
- `/api/fiber/node` reports storage/key readiness, configured asset, matching channels and unavailable payout capability separately from live/demo mode.

## Asset support

`Fibt` is the Fiber testnet network discriminator, not the token name. CKB uses 8 decimals and a disclosed 1 USD-equivalent = 1 CKB test mapping. xUDT requires actual token decimals, `udt_type_script`, correct base units and a funded matching channel. A whitelist entry alone does not enable stablecoin settlement. The quoted fee is an accounting allocation; the full invoice amount settles to the operator node, not two independently routed payouts.

## Verification

`pnpm test` covers arithmetic, encryption, ownership, concurrent reservations, cancelled/expired claims, live failures, node-confirmed settlement, shared pools and alert isolation. `pnpm test:e2e` exercises the actual application on desktop and mobile with explicitly non-production fixtures. `pnpm fiber:smoke` verifies a running live or demo deployment.
