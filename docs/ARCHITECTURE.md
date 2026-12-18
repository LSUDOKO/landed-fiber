# Landed architecture

[README](../README.md) · [Live setup](FIBER-LIVE.md) · [Business and validation](BUSINESS.md)

## 1. Scope and deployed truth

Landed is a Next.js family-support prototype built above Fiber Network. The recorded live integration uses fnn **0.10.1**, two independent nodes and a funded CKB testnet channel. The public Vercel site is a **demo**, not the local live-node environment.

CoinGecko supplies indicative market references. The application does not execute an exchange order, hedge FX, fund a fiat account or deliver a bank/UPI payout. The operator controls the receiver node and application preimages. A recipient claim authorizes release to that operator receiver, not to a personal recipient wallet.

Demo mode simulates outcomes and moves no funds. Live invoice creation fails closed on missing storage, RPC or matching asset capacity; it never substitutes a demo settlement for a live failure.

## 2. System and trust boundaries

[![System architecture showing browsers, server-owned state, private RPC, independent payer, operator receiver and CKB testnet. Fiat delivery is outside the working boundary.](assets/system-architecture.png)](assets/system-architecture.png)

[Full resolution](assets/system-architecture.png) · [Editable SVG](assets/system-architecture.svg)

| Component | Responsibility | Relevant source |
|---|---|---|
| Sender / recipient browsers | Amounts, sharing, claim preview, language, history and receipt interfaces | [`app/`](../app), [`components/`](../components) |
| API guards | JSON schemas, signed sessions, owner access, mutation-origin checks, payer/cron authorization | [`lib/api.ts`](../lib/api.ts) |
| Quote service | Market references, exact-target arithmetic and owned 15-minute reservations | [`lib/quotes.ts`](../lib/quotes.ts), [`transfer.ts`](../lib/domain/transfer.ts) |
| Fiber adapter | Typed server-side JSON-RPC and independent receiver/payer clients | [`client.ts`](../lib/fiber/client.ts) |
| Invoice service | Creation, funding, release, cancellation and node reconciliation | [`service.ts`](../lib/fiber/service.ts) |
| Durable records | Financial JSON records, revisions, queries and request/spending budgets | [`lib/database.ts`](../lib/database.ts), [`store.ts`](../lib/fiber/store.ts) |
| Cryptography | AES-GCM, high-entropy capabilities, hashes and signed sessions | [`lib/security.ts`](../lib/security.ts) |
| Asset checks | Exact type-script matching, decimals and enabled ready-channel capacity | [`assets.ts`](../lib/fiber/assets.ts) |
| Pools / keysend | Aggregate coordination and invoice-free payments | [`pools.ts`](../lib/fiber/pools.ts), [`keysend.ts`](../lib/fiber/keysend.ts) |

### Boundary A: browser → application

The browser is untrusted. Client amounts, rates or fees do not become authoritative financial state. Sender actions use the signed owner session; mutation requests require same-origin JSON and the application header. Recipient authorization uses a private capability. Neither mechanism gives the browser a general operator-payer key.

### Boundary B: application → market data

Market data is an external reference, not executable liquidity. Quotes include source/freshness and expose uncertainty around withdrawal fees. Test fixtures are explicit and cannot silently become production quotes.

### Boundary C: application → private Fiber RPC

Receiver and optional operator-payer URLs are distinct. The receiver does not become the payer by default. HTTP JSON-RPC uses IDs, `params: [args]`, a 10-second transport timeout, transport/result checks, no-store caching and optional server-side bearer authentication. Network reachability does not prove matching asset liquidity.

### Boundary D: operator custody → future delivery

Fiber settles the full invoice into the operator-controlled receiver. The displayed net/fee split is accounting, not independently routed payments. Fiat funding, actual FX and licensed local payout remain outside the implementation. The application must not label receiver `Paid` as bank delivery.

## 3. Transfer sequence

[![Eight-step conditional invoice sequence from quote through recipient authorization to receiver Paid and sanitized receipt.](assets/payment-sequence.png)](assets/payment-sequence.png)

[Full resolution](assets/payment-sequence.png) · [Editable SVG](assets/payment-sequence.svg)

### 3.1 Quote and amount ownership

`lockQuote` loads supported corridor market references and recomputes the financial result. It persists an owner, amount, fee allocation, rate, venue, sender currency, target currency and a 15-minute expiry. The record remains explicitly `indicative`.

The fee is 75 basis points, rounded up to cents. For an exact recipient target, `grossCentsForFiat` rounds the required net cents upward and ensures gross minus fee covers the modeled net. This avoids arithmetic underfunding; it does not guarantee execution of that fiat rate.

### 3.2 Persist before invoice creation

`createInvoice` requires an owned, unexpired `locked` quote. A prior invoice can be reused when its context matches; a quote cannot silently be repurposed for another pool/transfer. Before live RPC, the service checks receiver inbound capacity for the selected exact asset.

The quote is atomically reserved as `creating`. A random 32-byte preimage produces a **CKB-personalized BLAKE2b-256** payment hash (`ckb-default-hash`). The invoice record stores encrypted preimage and recoverable capability, a separate capability digest, amount, asset, expiry, owner and context. It is persisted before `new_invoice`; the quote is linked to its payment hash.

Live `new_invoice` failure marks the record `failed` and returns an error. There is no simulated success fallback. The user requests a fresh quote rather than assuming that an uncertain creation completed.

### 3.3 Independent funding

A separate wallet can pay the invoice displayed by the application. The application can also use an explicitly authorized operator payer, with matching outbound capacity and persistent spending budgets. `submitting` is reserved before `send_payment` so concurrent actions do not blindly submit twice.

A transport error can happen after the node accepted a send. Such an outcome stays uncertain; reservations are not automatically reimbursed and the payment is not automatically resent. Funding is confirmed through node reconciliation, not by the success of an HTTP request alone.

### 3.4 Recipient-authorized release

The private claim format combines the payment hash and a high-entropy capability. Claim lookup validates syntax and compares the capability digest in constant time. Pool contributions cannot bypass aggregate claim through the regular individual claim path.

Only held/eligible records may enter `settling`. The service requests `settle_invoice(hash, preimage)` with bounded retry for the recognized “still open” condition, then reconciles. Receiver `Paid` confirms settlement. A configured payer is independently queried, but an arbitrary external payer’s wallet may be the only source of payer-side evidence.

### 3.5 Receipt and privacy

Public records exclude the owner, preimage ciphertext, capability ciphertext and capability digest. The public invoice route additionally suppresses sender-only note/quote information for non-owners. The owner view may recover a private claim capability for sharing; it is not a public receipt field.

Receipts retain normalized status, financial accounting, observed node evidence and timestamps. They do not expose raw RPC secrets and do not certify bank delivery, legal finality or every possible dispute outcome.

## 4. Payment states and separate clocks

[![Payment state summary and the three independent clocks. Refund confirmation requires receiver and configured payer evidence.](assets/payment-states.png)](assets/payment-states.png)

[Full resolution](assets/payment-states.png) · [Editable SVG](assets/payment-states.svg)

| State | Meaning |
|---|---|
| `created` | Unpaid invoice record; creation alone locks no funds |
| `submitting` | Operator send reserved or outcome uncertain |
| `paid` | Receiver `Received`: held, not released |
| `settling` | Release reserved/requested; not confirmed |
| `settled` | Receiver `Paid`, or explicitly simulated demo settlement |
| `cancelling` | Eligible unpaid cancellation reserved/requested |
| `cancelled` | Unpaid node cancellation acknowledged/confirmed |
| `expired` | Unpaid invoice window elapsed; not a refund |
| `refund_pending` | Held timeout observed or refund outcome unconfirmed |
| `refunded` | Receiver `Expired`/`Cancelled` and configured payer `Failed`/`Failure` observed |
| `failed` | Live invoice creation failed; no demo substitute |

### Clock 1: 15-minute quote reservation

This controls use of the quote for creation. It is not an executed FX contract and does not cancel a payment that has already been held.

### Clock 2: 60-minute unpaid invoice expiry

This controls the unpaid creation window. Only `created`/`expired` invoices are eligible for the sender’s unpaid cancellation action. Unpaid expiration is not a paid refund.

### Clock 3: held TLC timeout

The service reads the matching payment hash’s pending TLC expiry from receiver channel evidence. If it cannot observe a deadline, timing remains unknown. Passing an observed deadline can move a held record to `refund_pending`; it cannot by itself prove returned funds.

Refund confirmation needs **both** receiver cancellation/expiry and configured payer failure. If the payer is external and not observable by the configured payer, its wallet owns that missing evidence. Claims near timeout can race with node state; the interface must not promise an instant refund.

### Reconciliation precedence

1. Receiver `Paid` confirms `settled`, including when external payer evidence is unavailable.
2. A reserved unpaid cancellation with receiver `Cancelled` confirms cancellation.
3. Receiver `Received` establishes held `paid`, or `refund_pending` after a known deadline, unless already settling/settled/refunded.
4. Eligible held states become `refunded` only with both refund evidence conditions.
5. A known passed held deadline moves `paid`/`settling` to `refund_pending`.
6. A `created` record past unpaid expiry becomes `expired`.
7. Missing/transient receiver RPC evidence leaves prior state intact; payer failure to respond does not invent a result.

## 5. Storage, concurrency and recovery

`@libsql/client` stores financial records as JSON with indexed owner/kind fields and a revision. SQL is parameterized. Compare-and-swap updates use expected revision and bounded retries rather than unconditionally overwriting concurrent state. Persistent budget increments are guarded against the configured limit.

- Development uses `.data/landed.db`; its directory is private.
- Production/Vercel require an explicit stable key. Vercel requires remote libSQL, not an ephemeral local database.
- `LANDED_SECRET` is 32 bytes encoded as 64 hexadecimal characters. Development reuses a private local key when no explicit key is set.
- AES-256-GCM stores IV, authentication tag and ciphertext; claim capabilities are high entropy and separately hashed for validation.
- Sender sessions use HMAC signatures; SHA-256 capability/session functions are distinct from the CKB-personalized payment hash.
- Back up **database and key together**. A database without its key may leave outstanding holds unrecoverable through this application.
- A restored deployment must retain the same node/asset assumptions and reconcile before retrying uncertain actions.

Owner history returns at most 500 records. Pools query invoices directly so long histories cannot hide contributions. Scheduled reconciliation selects up to 500 oldest-checked nonterminal invoices and records the attempt before RPC, reducing starvation by unreachable older records.

This is a prototype with conservative recovery mechanisms, not a claim of audited disaster recovery, multi-region consistency or high-load reliability.

## 6. Asset and channel requirements

| Concept | Implemented meaning |
|---|---|
| `Fibt` | Testnet invoice-network discriminator, not settlement asset |
| CKB | Eight decimals; 100,000,000 shannons per CKB |
| Test amount | Disclosed mapping: 1 USD-equivalent = 1 CKB |
| Token configuration | Actual supported decimals plus exact type-script `code_hash`, `hash_type`, `args` |
| Matching channel | Enabled `ChannelReady`; no UDT script for CKB, exact script for xUDT |
| Receiver readiness | Matching inbound `remote_balance` at least the requested units |
| Operator payer readiness | Matching outbound `local_balance` at least the requested units |

A matching positive-balance channel in the node UI is not proof that every requested amount fits. A whitelist/RUSD entry is not a funded-channel or successful-settlement proof. Token units are derived from the prototype’s USD-equivalent cents, not from an executed token/fiat trade.

## 7. Requests, pools, keysend and alerts

### Requests

Requests express an amount/purpose and provide a sharing/QR interface. They do not implement a WhatsApp business API or a licensed collection/payout service. Private claim capabilities must not be published in public screenshots or support logs.

### Family pools

Pools persist owner, target, fiat currency and encrypted aggregate claim capability. Each contribution uses an owned quote in the pool currency and receives a distinct invoice; at most 20 contributions are allowed. Only `paid`/`settling`/`settled` contributions count toward received value.

Aggregate claim validates the pool capability and funded target and rejects missing or unresolved `created`, `submitting`, `cancelling` or `refund_pending` contributions. Settlement is reserved, races with new contributions are checked, then held invoices settle **sequentially**. Partial completion is possible and remains reconcilable. This is application coordination, not protocol-atomic settlement.

### Keysend

An owner-scoped idempotency key reserves a record before sending. Reusing it with another amount is rejected. The receiver public key comes from node information; `send_payment` uses `keysend: true` and the selected asset. `get_payment` refreshes known hashes. An unknown outcome is not automatically resent. The destination is the operator receiver, not a personal recipient account.

### Alerts

Subscriptions and one-time hits persist. Owner polling supports the in-app inbox. Protected scheduled checks select oldest-checked batches of up to 500. Optional HTTPS webhook delivery rotates through ten pending deliveries with five-second timeouts. Delivery is **at-least-once**; consumers deduplicate by alert ID.

A configured `CRON_SECRET` is authorization, not a scheduler. Provision the schedule and webhook infrastructure explicitly; do not imply WhatsApp or other unimplemented messaging delivery.

## 8. Operational topology and readiness

`GET /api/fiber/node` separates mode, storage/key readiness, receiver and payer information, matching channels and unsupported payout capability. In live mode, overall `ready` primarily depends on persistence and receiver asset readiness; it does not certify payer spend capacity, funded stablecoins, a working scheduler or fiat delivery.

Private RPC must be reachable from the application host. Vercel cannot reach a developer’s loopback URLs. A hosted live configuration needs remote libSQL, a stable key, private reachable/authenticated nodes and monitoring.

Protected **GET** jobs:

- `/api/fiber/reconcile`
- `/api/alerts/check`

Both require `Authorization: Bearer <CRON_SECRET>`. Keep cron/payer/RPC tokens server-side. Never commit actual environment files, node secrets, preimages or claim capabilities.

## 9. Verification and remaining engineering work

The recorded 18 December 2026 checks passed 84 unit tests, 12 desktop/mobile browser tests, type checking, lint and production build. Local CKB testnet checks covered hold settlement, independent-payer detection, mobile claim, keysend, unpaid cancellation and paid-hold recovery after restart.

[Recorded receipt](screenshots/receipt.png) · [Local node](screenshots/node.png) · [Public CI](https://github.com/LSUDOKO/landed-fiber/actions/runs/50359696884)

The receipt’s approximately 0.79-second held-to-settled observation is one local result, not an end-to-end payout SLA. Tests with explicit fixtures do not prove production market-data availability. No independent security audit is claimed.

Before production claims: independently reproduce hosted live settlement; test multi-hop/liquidity constraints, concurrent operations, timeout races, partial pools and restored backups; secure funded token channels; complete security review; and establish lawful funding/FX/payout operations.

## 10. Upstream references

- [Fiber repository](https://github.com/nervosnetwork/fiber)
- [RPC documentation](https://github.com/nervosnetwork/fiber/blob/develop/crates/fiber-lib/src/rpc/README.md)
- [Payment invoice specification](https://github.com/nervosnetwork/fiber/blob/develop/docs/specs/payment-invoice.md)

Upstream `develop` evolves; the recorded application integration uses fnn 0.10.1. The application source is the authority for its own authorization, state and persistence behavior.
