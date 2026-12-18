<p align="center"><img src="public/brand/banner.svg" alt="Landed — money home over Fiber Network: Dubai sender node to Lucknow receiver node through a rate-locked hold invoice" width="100%"></p>

# Landed — send money home over Fiber, see exactly what lands

**“Show Me the Use Case”: Fiber Network Product Hackathon · Nervos CKB**

[![Watch the demo](https://img.shields.io/badge/▶_Live_demo_video-demo--video.mp4-111111?style=flat-square)](demo-video.mp4)

Landed is a WhatsApp-native remittance flow for workers abroad and family at home. It compares live market rates across the destination country, converts from the currency the sender actually earns (AED, SGD, USD…), rounds the exact target *up* after a printed **0.75% fee**, then moves the money through a **Fiber hold invoice**: funds lock in a payment channel until the receiver claims — or expire back. Settlement is confirmed by both Fiber nodes, recorded in a durable receipt, and visible live on the [/node](app/node/page.tsx) status page.

**▶ [Watch the 82-second live demo](demo-video.mp4)** — recorded against the real fnn nodes below: live quote → exact-target lock → hold invoice → pay over Fiber → Hindi claim → settled → receipt → node status → keysend.

<p align="center">
  <img src="docs/screenshots/send.png" alt="New send flow: server-reserved 15-minute quote, AED to INR exact-target entry" width="49%">
  <img src="docs/screenshots/node.png" alt="Live Fiber node status: receiver and payer fnn v0.10.1 nodes, ChannelReady channel, RUSD whitelisted" width="49%">
</p>
<p align="center">
  <img src="docs/screenshots/receipt.png" alt="Persistent receipt: settled timeline, receiver Paid, payer Success, routing fee 0x0" width="49%">
  <img src="docs/screenshots/claim.png" alt="Receiver claim page in Hindi: locked amount, no wallet, no app" width="49%">
</p>

## The problem (measured, not assumed)

- **Remittance is expensive and opaque.** The global average cost of sending $200 home is **6.36%** — about $12.72 — and most of it hides in the exchange-rate margin, so the sender often cannot know what the receiver will actually get ([World Bank Remittance Prices Worldwide](https://remittanceprices.worldbank.org/homepage)).
- **The corridor is enormous.** India is the world’s largest remittance recipient — roughly **$125B+ in a single recent year** (World Bank / [KNOMAD](https://www.knomad.org/) migration and remittance briefs) — yet the sender still has to trust a bank/agent quote that can change between sending and arrival, with settlement taking days.
- **The receiver pays the friction.** Cash pickup points, agent fees, account requirements and opening hours all sit on the family member least able to absorb them.
- **Micropayments don’t work on legacy rails.** A $1.50 fee on a $200 send is viable on a payment channel; it is not viable where every transfer carries card/agent overhead.

Landed attacks the verifiable part of this problem head-on: **show the exact landed amount before sending, lock it, move it conditionally over Fiber, and prove settlement with both nodes’ evidence.**

## The solution loop

**Ravi (Dubai)** types the exact rupees his mother needs. Landed reserves a server-side quote (15 minutes), converts AED→USD→INR with upward rounding after the printed 0.75% fee, and creates a **hold invoice** on the receiver Fiber node. He pays the invoice — from his own wallet by QR/invoice string, or via the operator test payer in local dev. The TLC is held (`Received`) until **Amma (Lucknow)** opens the WhatsApp claim link — Hindi or Bahasa page, no wallet, no app, no seed phrase — and claims. Settlement releases only then (`Paid`), and a persistent receipt records the timeline forever. Unpaid invoices expire; held payments that never settle time out distinctly; nothing is ever silently re-sent.

<p align="center"><img src="docs/screenshots/family-scenario.jpg" alt="Ravi in Dubai sending, Amma in Lucknow claiming — the two phones Landed connects" width="100%"></p>

## Judging criteria — evidence map

*Each row: what judges scan for → the shipped evidence → how to verify in under a minute.*

| Criterion | Evidence in this repo | Verify |
|---|---|---|
| **Functional completeness** | Full loop shipped: server quotes with reservations → encrypted hold invoices → wallet/operator payment → authenticated private claim → node-confirmed settlement → durable receipts. Plus request links, family pools, keysend, persistent alerts, history, node status | `pnpm fiber:smoke` (quote→invoice→unpaid-claim-rejected→pay→settle→receipt) |
| **User flow & experience** | One persona story (Dubai→Lucknow), exact-target mode, lock countdown, settlement timer, WhatsApp share, cancel-before-pay, distinct pending/failed/expired states, mobile-first claim & receipt | `/send`, then the claim link in incognito |
| **Relevance to Fiber & CKB** | Money moves *only* through CKB-funded Fiber channels; claim = hold-invoice settlement; keysend = second primitive; pools = multiple held invoices; asset-aware xUDT/RUSD matching-channel validation | `/node` page, `GET /api/fiber/node` |
| **Technical soundness** | Encrypted preimages (never serialised), CKB blake2b-person hashes pinned by tests vs Python `hashlib`, opaque claim capabilities, server-owned amounts (client overrides rejected), atomic revisions, idempotent pay/claim/keysend, retry-without-resend semantics | `pnpm test` — 84 unit tests |
| **User friendliness** | Receiver: EN/हिन्दी/Bahasa, big tap targets, paste-code fallback, zero installs. Sender: wallet invoice QR or operator payer, plain-language fees in their own currency | Open `/c` on a phone |
| **Market viability** | 6.36% average cost problem; India corridor; printed 0.75% fee (≈$1.50 per $200 vs ≈$12.72 bank average); request-links as the viral loop; diaspora-group distribution. Hypotheses and validation status separated honestly in [docs/BUSINESS.md](docs/BUSINESS.md) | `docs/BUSINESS.md` |
| **Documentation quality** | This README · [JUDGES.md](JUDGES.md) 5-minute path · [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · [docs/FIBER-LIVE.md](docs/FIBER-LIVE.md) · [docs/VIDEO.md](docs/VIDEO.md) · setup/smoke scripts | Start at `JUDGES.md` |
| **Practical usefulness** | Exact-target quoting for real family needs (fees, medicine), permanent receipts for disputes, restart-surviving holds and history, server-side alerts with inbox + webhooks | `/request`, `/pool`, `/history`, `/r/[hash]` |
| **Potential for development** | Corridor = config; RUSD/xUDT = asset config + funded matching channel (code path shipped, readiness reported live); browser-wallet payer; licensed payout partner; recurring sends | Roadmap below + `/api/fiber/node` readiness fields |

## Deep Fiber integration

Fiber is not the checkout button here — it is the escrow, the settlement evidence, and the fee economics.

```mermaid
sequenceDiagram
  participant S as Sender (Dubai)
  participant API as Landed API (server quotes · SQL · encrypted holds)
  participant W as Wallet / operator payer fnn
  participant R as Receiver fnn (LSP side)
  participant F as Family (Lucknow)
  S->>API: exact target (INR) + sender currency (AED)
  API-->>API: reserve quote 15m, convert + round up after 0.75% fee
  API->>R: new_invoice(payment_hash = ckbHash(preimage))
  R-->>API: invoice_address fibt1… (preimage stays encrypted server-side)
  API-->>S: invoice string + QR + private claim link
  S->>W: send_payment(invoice) through funded channel
  W->>R: TLC held — get_invoice = Received
  F->>API: claim code (capability, unpaid claims rejected)
  API->>R: settle_invoice(preimage) only after authorized claim
  R-->>API: Paid · payer get_payment = Success (fee shown)
  API-->>F: settled panel + persistent receipt /r/[hash]
  Note over R: unpaid expiry ≠ held-payment timeout ≠ cancelled — all distinct states
```

| Fiber primitive | Landed usage | Live evidence |
|---|---|---|
| **Payment channels** | Payer→receiver channel funded 9,000 CKB; receiver auto-accepts ≥100 CKB (`0x2540be400`) | `ChannelReady` on [/node](app/node/page.tsx); channel `0xc3e3f6a1…755f` |
| **Hold invoices** | `new_invoice` with server-chosen `payment_hash = blake2b-256(preimage, person="ckb-default-hash")`; preimage encrypted at rest (LANDED_SECRET), revealed only via authenticated claim → `settle_invoice` | Lifecycle `Open → Received → Paid` observed at RPC level; claim-before-pay correctly rejected by API + smoke test |
| **Keysend** | Invoice-free `send_payment {target_pubkey, amount, keysend:true}` tips with owner-scoped idempotency + spending budgets | Live tips `Success`, fee `0x0`, ~1s (see demo video) |
| **Family pools** | Distinct held contribution invoices per contributor; only *received* funds count toward the goal; coordinated settlement to the recipient capability | `/pool` — create goal → contributor links → settle |
| **Multi-asset channels** | Asset-aware RPC: CKB today (`FIBER_ASSET=CKB`, 8 decimals, disclosed 1 USD = 1 testnet CKB demo mapping); RUSD/xUDT via type-script + decimals config, validated by *matching funded channel* (`assetMatches`) | `/api/fiber/node` reports `assetMatches: true` and whitelisted `RUSD` from `udt_cfg_infos` |
| **Routing & fees** | Direct-channel payments observed at fee `0x0`; node TLC fee parameter `0x3e8` (1000 millionths) reported live; gossip peers via official testnet bootnodes | Receipt shows receiver `Paid` + payer `Success` + routing fee side by side |
| **Timeouts** | Unpaid-invoice expiry and held-payment (TLC) timeout are separate, timestamped fields on every receipt | Receipt screenshot above |

Official references used: [Fiber encrypted-data payment tutorial](https://www.fiber.world/docs/build/encrypted-data-payment) (preimage-released delivery), [Fiber toolchain](https://www.fiber.world/docs/build/toolchain), [fnn releases](https://github.com/nervosnetwork/fiber/releases) (v0.10.1, `d9b6bbd 2026-11-14`).

### Live evidence (18 Dec 2026, CKB Pudge testnet)

- **Nodes:** receiver `0270b85f…0434ff`, payer `03dd343c…bc249a` (fnn v0.10.1) — identity, peers, channels and balances live at `/node` and `GET /api/fiber/node`.
- **Funding:** 100,000 testnet CKB per node via the public faucet API; receiver `ckt1qzda0cr…sztauwjr3enswl80vs5d2knw`, payer `ckt1qzda0cr…s50xwsqw3vrnhkmfh9mt7mg5kt47vt2rjrd67ahcs6j8es`.
- **Channel:** 9,000 CKB payer→receiver, `AwaitingTxSignatures → AwaitingChannelReady → ChannelReady`; balances reconcile to the shannon across smoke tests, demo-video settlements and keysends (see `/node`).
- **App-level proof (re-run today):** `pnpm fiber:smoke` → invoice `7c7a4548…2837`, receiver `Paid`, payer `Success`, **paid→settled 0.79s**, receipt verified free of any secret leakage.
- **Code proof:** blake2b-person hashes pinned against Python `hashlib` vectors (`test/unit/ckbHash.test.ts`); ownership, tamper-resistance, pool races, alert delivery and concurrent-send regressions covered in the 84-test suite.

## Feature catalog

- **Server quotes** — owned 15-minute reservations, sender-currency conversion, exact-target upward rounding, client financial overrides rejected (`POST /api/fiber/quotes`)
- **Hold invoices** — encrypted preimages, wallet-payable invoice string + QR, automatic receiver-side payment detection, cancel-distinct-from-refund states
- **Private claims** — opaque capabilities, server-resolved previews (amounts never trusted from the client), settlement confirmed only on receiver `Paid`
- **Durable receipts & history** — libSQL records with atomic revisions; holds and history survive restarts; sanitized node evidence, no secrets in receipts
- **Family pools** — cross-browser goals, distinct contribution invoices, funded-progress accounting, recipient-authorized settlement
- **Keysend tips** — asset-aware, idempotent, budget-capped, persisted outcomes (uncertain sends stay pending, never blind-retried)
- **Alerts** — persistent subscriptions + inbox, protected scheduled checks (`CRON_SECRET`), optional HTTPS webhook with retry
- **Node operations** — `/node` status page, readiness API (persistence and matching-asset channels reported separately from mode), reconcile endpoint

## Architecture

```mermaid
flowchart LR
  UI[Next.js UI<br/>EN · हिन्दी · Bahasa] --> API[API routes<br/>quotes · invoices · claim · pools · alerts]
  API --> SVC[Fiber service layer<br/>assets · sessions · budgets]
  SVC --> RPC[fnn JSON-RPC<br/>new_invoice · send_payment<br/>settle_invoice · keysend]
  RPC --> CH[(CKB-funded<br/>payment channels)]
  API --> DB[(libSQL durable records<br/>encrypted preimages)]
  API --> CG[CoinGecko market data<br/>provenance per number]
```

Key code: `lib/fiber/service.ts` (state transitions), `lib/fiber/client.ts` (fnn RPC, asset-aware), `lib/fiber/assets.ts` (CKB/xUDT scaling + matching), `lib/fiber/store.ts` + `lib/database.ts` (durable encrypted holds), `lib/security.ts` (sessions/capabilities), `lib/quotes.ts` (server reservations), `app/api/fiber/*` (surface above). Full detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Run & verify

```bash
pnpm install --frozen-lockfile
pnpm setup:local        # private local demo config (.env.local + .data/, mode 600)
pnpm dev                # http://localhost:3000 (demo mode, labelled)
pnpm test               # 84 unit tests
pnpm typecheck && pnpm lint && pnpm build
pnpm test:e2e           # Playwright desktop + mobile flows (pnpm exec playwright install chromium first)
```

Live testnet (two fnn v0.10.1 nodes — full checklist in [docs/FIBER-LIVE.md](docs/FIBER-LIVE.md)):

```bash
bash scripts/fiber-setup.sh            # keys + nodes (local only, never committed)
FIBER_MODE=live FIBER_RPC_URL=http://127.0.0.1:8227 \
FIBER_PAYER_RPC_URL=http://127.0.0.1:8237 pnpm start
BASE_URL=http://localhost:3000 pnpm fiber:smoke   # expect: settled, receiver Paid / payer Success
curl -s localhost:3000/api/fiber/node             # readiness, channels, asset match
```

## Live-setup & hosting settings

| Variable | Purpose |
|---|---|
| `FIBER_MODE=demo\|live` | Simulated vs real fnn settlement (live fails closed if RPC unavailable) |
| `FIBER_RPC_URL` / `FIBER_PAYER_RPC_URL` | Receiver (LSP-side) and payer node RPC — loopback/private only |
| `FIBER_ASSET`, `FIBER_ASSET_DECIMALS`, `FIBER_ASSET_TYPE_SCRIPT` | CKB today; RUSD/xUDT when a funded matching channel exists |
| `LANDED_SECRET` | 32-byte hex key encrypting hold preimages (required in production) |
| `LIBSQL_URL` (+ token) | Durable records; local file by default, remote `libsql://` for hosted deploys |
| `FIBER_PAYER_ACCESS_KEY`, budgets | Operator-payer authorization + spend caps |
| `CRON_SECRET`, `ALERT_WEBHOOK_URL` | Scheduled alert/reconcile checks and delivery |

Hosting this build requires a remote `LIBSQL_URL` plus `LANDED_SECRET` (the current public deployment serves the earlier demo-mode UI). The live judge path above runs locally exactly as the brief allows, and `/api/fiber/node` always reports true readiness.

## Roadmap

1. **RUSD mainnet corridor** — funded matching xUDT channel + licensed INR cash-out partner (quote→claim→payout end-to-end in fiat).
2. **Sender wallets everywhere** — external wallet invoice payment is already detected automatically; next is in-browser payer nodes so custody never sits with the operator.
3. **Recurring sends** — monthly AED→INR with one-tap approval, building on persistent alerts.
4. **More corridors** — PH, NG, PK via the same config pattern (`lib/corridors.ts`).

## Lineage

CoinGecko quote foundations are adapted from the author’s own earlier open-source remittance prototype ([LSUDOKO/landed](https://github.com/LSUDOKO/landed), MIT). The Fiber settlement core — encrypted hold invoices, capability claims, durable receipts, pools, keysend, alerts, node operations and tests — was built new for this hackathon in December 2026. License: MIT (`LICENSE`).
