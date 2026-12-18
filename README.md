<p align="center"><img src="public/brand/banner.svg" alt="Landed — money home over Fiber Network: Dubai sender node to Lucknow receiver node through a rate-locked hold invoice" width="100%"></p>

# LANDED

[![ci](https://github.com/LSUDOKO/landed-fiber/actions/workflows/ci.yml/badge.svg)](https://github.com/LSUDOKO/landed-fiber/actions/workflows/ci.yml) [![live demo](https://img.shields.io/badge/live%20demo-landed--fiber.vercel.app-c2410c)](https://landed-fiber.vercel.app) [![demo video](https://img.shields.io/badge/demo%20video-82s%20live%20settlement-111827)](demo-video.mp4) ![Fiber fnn v0.10.1](https://img.shields.io/badge/Fiber-fnn%20v0.10.1-1f2937) ![CKB testnet](https://img.shields.io/badge/CKB-testnet-1f2937) ![tests](https://img.shields.io/badge/tests-84%20unit%20·%2012%20e2e-brightgreen)

Landed lets a worker abroad send money home over **Fiber Network** (fnn v0.10.1) on CKB testnet and *see the exact amount land before paying*: a server-reserved 15-minute quote, a printed 0.75% fee, funds locked in a **Fiber hold invoice**, and a claim link the family settles in seconds — no wallet, no app, no bank queue. Every settlement is confirmed by both Fiber nodes and kept as a permanent receipt.

**Live demo:** https://landed-fiber.vercel.app (hosted demo-mode UI, no install) · **Live nodes:** two local fnn v0.10.1 testnet nodes (setup in [docs/FIBER-LIVE.md](docs/FIBER-LIVE.md)) · **Video:** [`demo-video.mp4`](demo-video.mp4) (82s, recorded against the live nodes: quote → hold invoice → pay → Hindi claim → settled → receipt → node status → keysend)

<p align="center">
  <img src="docs/screenshots/send.png" alt="Send flow: server-reserved 15-minute quote, AED to INR exact-target entry" width="49%">
  <img src="docs/screenshots/node.png" alt="Live Fiber node status: receiver and payer fnn v0.10.1 nodes, ChannelReady channel, RUSD whitelisted" width="49%">
</p>

| Try it | What you see |
| --- | --- |
| [`/`](https://landed-fiber.vercel.app) | Live ranked quotes per corridor with the 90-day “good day to send?” percentile meter |
| [`/send`](https://landed-fiber.vercel.app/send) | Exact-target or you-send quoting, 15-minute rate reservation, hold-invoice creation, wallet invoice QR |
| [`/request`](https://landed-fiber.vercel.app/request) | Ask-for-money link with reason + WhatsApp share, and an instant keysend tip |
| [`/pool`](https://landed-fiber.vercel.app/pool) | Family goal pool: distinct contribution invoices, funded-progress settlement |
| [`/c`](https://landed-fiber.vercel.app/c) | Receiver claim page (EN / हिन्दी / Bahasa): locked amount, one-tap settle |
| [`/r/<paymentHash>`](https://landed-fiber.vercel.app) | Persistent receipt: timeline, receiver `Paid`, payer `Success`, routing fee, savings |
| [`/node`](https://landed-fiber.vercel.app/node) | Live node identity, peers, channels, balances and asset readiness (locally = real fnn nodes) |
| [`/history`](https://landed-fiber.vercel.app/history) | Owned transfer history, restart-persistent |

## Check it in five minutes

Nothing below asks you to trust a screenshot. Each line is something you can open or run yourself.

| Claim | How to check it |
| --- | --- |
| Two real fnn nodes settle the money | `curl localhost:3000/api/fiber/node` (locally) prints both pubkeys, `ChannelReady` channels with balances, and matching-asset status; [/node](app/node/page.tsx) renders the same |
| A hold invoice really locks, then releases on claim | Full app proof: `BASE_URL=http://localhost:3000 pnpm fiber:smoke` → `SMOKE OK` with receiver `Paid` / payer `Success` (observed: invoice `7c7a4548…2837`, paid→settled **0.79s**) |
| Unpaid claims cannot steal the money | The smoke script itself asserts this: claim-before-pay must fail, and it does |
| Payment hashes use the CKB hash, not sha256 | `pnpm test` → `test/unit/ckbHash.test.ts` pins blake2b-person output against Python `hashlib` vectors |
| Receipts leak no secrets | The smoke script greps the receipt for `preimageCipher` / `payment_preimage` / `claimCipher` and fails if found |
| Keys end never blind-retries | Keysend/pool/pay routes poll node status and return *check status* on uncertainty; covered by unit + Playwright suites |
| Channels are funded on CKB testnet | Faucet claims `710867` (receiver) and `710868` (payer), 100,000 CKB each; balances readable at [/node](app/node/page.tsx) and summing to the 8,900 CKB channel capacity |
| The suite is real | `pnpm test` (**84 passed**), `pnpm test:e2e` (**12 passed**, desktop + mobile), `pnpm typecheck && pnpm lint && pnpm build` — all re-run 18 Dec 2026 |

## Where each question is answered

| Question | Where |
| --- | --- |
| What problem, for whom, how often | [The problem](#the-problem) below, [docs/BUSINESS.md](docs/BUSINESS.md) |
| How big the market is, with working shown | [How big it is](#how-big-it-is) |
| Why Fiber, and exactly how it is used | [How it uses Fiber](#how-it-uses-fiber), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| Judge-by-judge evidence | [Judging criteria, in detail](#judging-criteria-in-detail) |
| What was measured, including failures | [Measured results](#measured-results) |
| What is real vs simulated on the hosted site | [Live and mocked](#live-and-mocked) |
| Security model | [Security model](#security-model), `lib/security.ts` |
| Run it yourself in 2 minutes (demo) / live testnet | [Run it yourself](#run-it-yourself) |
| Business, pricing, go-to-market | [docs/BUSINESS.md](docs/BUSINESS.md) |

## The problem

**Remittance is expensive, and the price is hidden.** The global average cost of sending $200 internationally is **6.36%** ([World Bank Remittance Prices Worldwide](https://remittanceprices.worldbank.org/homepage)) — and most of that cost is not a visible fee. It is the exchange-rate margin: the sender is quoted one rate, the family receives another, and nobody shows the sender the final local-currency amount before they commit. Settlement then takes hours to days through correspondent banking.

**The corridor is one of the largest financial flows on earth.** India is the world’s largest remittance recipient, at roughly **$125B+ in a single recent year** (World Bank / [KNOMAD](https://www.knomad.org/) migration and remittance briefs). The senders are overwhelmingly migrant workers — Gulf construction staff, nurses in Singapore, seafarers, students — sending monthly, for rent, school fees and medicine. The receivers are parents who should not need a bank branch, a card or a crypto wallet to be paid.

**Three frictions compound:**

1. **No certainty of amount.** “They get exactly ₹5,000” is the sentence families actually care about. Incumbent apps quote an *amount sent*; the *amount received* emerges later, after FX conversion and deductions nobody itemised.
2. **No certainty of timing.** A hold-until-claim model fixes this structurally: either the receiver claims and it settles in seconds, or the invoice expires and the money returns — no limbo, no support ticket.
3. **Micropayments don’t survive legacy rails.** A printed 0.75% fee ($1.50 on $200) only works when moving value costs ~nothing per payment. Payment channels make that true; card/agent networks cannot.

<p align="center"><img src="docs/screenshots/family-scenario.jpg" alt="Ravi in Dubai sending, Amma in Lucknow claiming — the two phones Landed connects" width="100%"></p>

## How big it is

Start from the cited corridor size and show the arithmetic (illustrative, not a forecast):

- India remittance inflow: **~$125B / year** (World Bank/KNOMAD, see above).
- Friction at the global-average 6.36% cost: **125B × 6.36% ≈ $7.9B per year** paid by senders/receivers worldwide on this corridor alone — the pool a transparent, channel-settled product competes for.
- Landed’s printed fee is **0.75%** of send value. Capture scenarios on corridor volume: 0.01% share ($12.5M volume) ≈ **$94k/yr** fee revenue; 0.1% ($125M) ≈ **$938k/yr**; 1% ($1.25B) ≈ **$9.4M/yr**. The point is not the scenario — it is that even the smallest wedge is a real business at channel costs, *if* trust and receiver UX are solved. That is why the product work went into exact-amount quoting, hold-invoice claims and receipts, not into more corridors.

The same pattern repeats in every major corridor (Philippines, Pakistan, Bangladesh, Indonesia, Nigeria — all ranked in the World Bank bilateral data linked above), and each new corridor in Landed is a config entry (`lib/corridors.ts`), not new code.

## What it does

Ravi, working in Dubai, opens Landed and types the exact rupees his mother needs — ₹5,000 for medicine. The server reserves a quote for 15 minutes: it converts AED→USD→INR at live ranked market rates, deducts the printed 0.75% fee, rounds *up* so Amma never lands short, and creates a **Fiber hold invoice** on the receiver node. Ravi pays the invoice (wallet QR, or operator test payer locally). The payment is **held** — visible as `Received` on the receiver node — until Amma opens the WhatsApp claim link. The page is in Hindi, shows ₹5,000 locked for her, and one tap settles the hold invoice: receiver `Paid`, payer `Success`, routing fee `0x0` observed on direct channel. She gets a permanent receipt URL the whole family can re-open. If nobody claims, the invoice expires and the funds return by protocol, not by customer support.

Worked example from the live app (captured in [demo-video.mp4](demo-video.mp4)): ₹5,000 exact target → hold invoice → paid over Fiber → Hindi claim settled in ~5s end-to-end (0.79s paid→settled on the automated smoke run). Typical $200 send maths: bank-average cost **$12.72** at 6.36% vs Landed fee **$1.50** at 0.75% — the family keeps ≈$11.22 more, shown on the fee-race card before paying.

## Using it, role by role

| Who | Screen | What they do there |
| --- | --- | --- |
| Sender (Ravi, Dubai) | [`/send`](app/send/page.tsx) | Enter exact target or send amount in AED/SGD/USD; reserve the 15-min quote; pay the Fiber invoice (wallet QR or operator payer); cancel unpaid invoices safely; share the claim link on WhatsApp |
| Receiver (Amma, Lucknow) | [`/c`](app/c/page.tsx) | Open link → see exact rupees locked → claim in EN/हिन्दी/Bahasa → settled panel + cash-out states. No wallet, no app, no keys |
| Family (siblings abroad) | [`/pool`](app/pool/page.tsx) | Chip into one goal (school fees) via distinct held contribution invoices; settlement coordinates only when the goal is actually funded |
| Requester (family at home) | [`/request`](app/request/page.tsx) | Ask for an exact amount with a reason (“for medicine”) → shareable exact-amount invoice link; also receive instant keysend tips |
| Operator / judge | [`/node`](app/node/page.tsx) | Live fnn identity, peers, channels, balances, asset match — the same data behind every receipt |

<p align="center">
  <img src="docs/screenshots/claim.png" alt="Receiver claim page: locked rupees, Hindi, one-tap claim" width="49%">
  <img src="docs/screenshots/receipt.png" alt="Persistent receipt: full state timeline with node evidence" width="49%">
</p>

## Judging criteria, in detail

The announcement judges on nine criteria. Each subsection below states what judges look for, what Landed shipped, and the proof you can run.

### 1. Functional completeness

*Judges look for:* a finished user-facing product with a working end-to-end demo — not a landing page, not a proposal, not mock buttons.

*Shipped:* the complete loop is implemented and exercised by automated tests against the real application — server-reserved quotes → encrypted hold invoices → wallet/operator payment with receiver-side detection → capability-authorized claim → node-confirmed settlement → durable receipts. Around it: request links, family pools with distinct contribution invoices, keysend tips, persistent alerts with inbox, owned history, and the node-operations page. The hosted deployment serves the demo-mode UI; the live path runs locally on two fnn nodes, exactly as the brief allows.

*Proof:* `pnpm fiber:smoke` executes quote→invoice→(unpaid claim must fail)→pay→settle→clean-receipt and prints `SMOKE OK`. Playwright suite (**12 passed** today) drives desktop *and* mobile viewports through funded-claim, cancellation, pool-funding, alert-hit and keysend flows.

### 2. User flow and experience

*Judges look for:* one understandable job, minimal steps, recoverable errors, a demo that tells a story in two minutes.

*Shipped:* a single persona arc (Dubai worker → Lucknow mother) maps 1:1 to the screens. Amount entry works both ways (“You send” / “They get exactly”), the quote locks with a live countdown, payment shows a settlement timer, and every terminal state (settled / expired / cancelled / pending) has plain-language copy in the user’s language. Cancel-before-pay, expiry-refund and *check-status-don’t-resend* guidance are built into the flows, not bolted on.

*Proof:* [`demo-video.mp4`](demo-video.mp4) — the 82-second live recording follows exactly this arc with burned-in step captions.

### 3. Relevance to Fiber Network and CKB

*Judges look for:* Fiber as the load-bearing rail, used in a way that only makes sense on Fiber.

*Shipped:* three distinct Fiber primitives in production paths — **payment channels** (9,000 CKB funded, `ChannelReady`), **conditional hold invoices** (the claim *is* the settlement; the preimage is released only on authorized claim), and **keysend** (invoice-free tips) — plus **asset-aware channel validation** (CKB today, RUSD/xUDT by config with matching-funded-channel checks). Quotes, fees and receipts all derive from channel/node state; remove Fiber and there is no product left.

*Proof:* [/node](app/node/page.tsx) and `GET /api/fiber/node` read live node identity, channels, balances and `assetMatches`; receipt pages show receiver `Paid` + payer `Success` read back from both nodes.

### 4. Technical soundness

*Judges look for:* correct money handling under failure: idempotency, expiry, races, secrets, restarts.

*Shipped:* preimages are random, encrypted at rest (`LANDED_SECRET`), and never serialised (receipt-leak assertion in the smoke test). Payment hashes use the CKB hash — blake2b-256 with person `ckb-default-hash` — pinned by unit tests against Python `hashlib`. Amounts are server-owned (client financial overrides rejected, quotes reserved with expiry). Pay/claim/keysend are idempotent with in-flight de-duplication; settlement retries while fnn reports *“still open”* instead of failing; uncertain sends stay `pending` and are never blindly resent. Records are durable (libSQL, atomic revisions) — a paid hold survives app restarts and claims with the same DB + key.

*Proof:* `pnpm test` (**84 passed** today) covers rounding, crypto, ownership, terminal-state regressions, live-failure semantics, concurrent sends, pools and alerts; `docs/ARCHITECTURE.md` documents every state transition.

### 5. User friendliness

*Judges look for:* a non-expert recipient succeeding without help or a wallet install.

*Shipped:* the receiver surface is the product’s centre of gravity — WhatsApp link → localized claim page (EN/हिन्दी/Bahasa) → one tap → settled, with copy-paste code fallback and explicit payout states. Senders see costs in the currency they earn, in ₹/Rp formatted for their locale, with the fee printed before paying and a fee-race comparison against the bank average.

*Proof:* open the claim link from any send in an incognito window on a phone; switch language; claim. The demo video’s second half is exactly this, unedited.

### 6. Market viability

*Judges look for:* a real, sized problem; a defined audience; a revenue line; a credible route to users.

*Shipped:* problem and sizing are sourced above (6.36% global-average cost; ~$125B India corridor; friction-pool and capture arithmetic shown). Revenue is the printed 0.75% fee — visible on every quote before money moves. Distribution is designed into the product: request-from-home links recruit senders, pools recruit families, and both travel over WhatsApp where diaspora coordination already happens. Validation status is kept honest and current in [docs/BUSINESS.md](docs/BUSINESS.md) (internal live tests logged; external unaided tests tracked as they complete).

*Proof:* [docs/BUSINESS.md](docs/BUSINESS.md) — audience, unit economics (illustrative $200 example: $12.72 bank vs $1.50 Landed), acquisition loops, evidence levels.

### 7. Documentation quality

*Judges look for:* docs that let them reproduce, verify and judge without asking the author anything.

*Shipped:* this README (criteria-by-criteria evidence), [JUDGES.md](JUDGES.md) five-minute path, [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) (boundaries, state machine, persistence/secrets, assets), [docs/FIBER-LIVE.md](docs/FIBER-LIVE.md) (node setup, wallet/operator payments, timeouts, hosting), [docs/BUSINESS.md](docs/BUSINESS.md), [docs/VIDEO.md](docs/VIDEO.md) shot script, plus `scripts/fiber-setup.sh` and `scripts/fiber-smoke.mjs` that do the setup/proof instead of merely describing it.

*Proof:* follow *Check it in five minutes* above — every claim there is a command or a URL.

### 8. Practical usefulness

*Judges look for:* output a real user can use in their real workflow today.

*Shipped:* exact-amount quoting for the three jobs families actually have (fees, medicine, monthly support); request links initiated by the receiver; shared-goal pools for siblings; permanent receipts that settle disputes (“show me the hash” ends arguments); restart-persistent history; server-side alerts when a target rate returns. The receipt format mirrors what a family needs: amount, both node verdicts, fee, and the full timeline.

*Proof:* receipt screenshot above is a real settled transfer (`7c7a4548…`, paid→settled 0.79s) rendered from durable storage.

### 9. Potential for further development

*Judges look for:* a credible next year, not a feature dump.

*Shipped roadmap:* (1) RUSD mainnet corridor — settlement asset already whitelisted and asset-matching already enforced in code; remaining work is funded token channels + a licensed cash-out partner. (2) Sender-side wallets / in-browser payer nodes (external wallet invoices are already detected automatically). (3) Recurring monthly sends with one-tap approval on the persistent-alerts infra. (4) New corridors by config alone.

*Proof:* [/api/fiber/node](app/api/fiber/node/route.ts) reports asset readiness separately from mode, so “RUSD-ready” is a measured state, not a slide.

## How it uses Fiber

| Step | Call | Why it matters |
| --- | --- | --- |
| Reserve quote | server-side `POST /api/fiber/quotes` (15-min reservation, server-owned amounts) | The payable amount can never be edited by the client after the price is shown |
| Create hold | `new_invoice {amount, currency:"Fibt", expiry, payment_hash}` on the receiver node | Payment hash = CKB hash of a server-held random preimage; the invoice is a locked conditional payment |
| Pay | wallet `send_payment {invoice}` or authorized operator payer → poll receiver `get_invoice` until `Received` | “Paid” in the UI means the receiver node actually holds the TLC — not that a button was clicked |
| Claim | capability-checked `POST /api/fiber/claim` → `settle_invoice {payment_hash, payment_preimage}` (retrying while *still open*) | Only an authorized claim releases the preimage; unpaid/cancelled/expired claims are rejected |
| Confirm | receiver `get_invoice = Paid`, payer `get_payment = Success` (fee shown, preimage revealed to payer) | Both sides agree before the receipt is final — the receipt quotes both verdicts |
| Keysend tip | `send_payment {target_pubkey, amount, keysend:true}` with idempotency + budgets | Invoice-free instant tips; uncertain attempts persist as pending, never auto-resent |
| Pool | distinct held invoice per contribution; only `Received/Paid` funds count; recipient-authorized coordinated settlement | Siblings fund one goal; no slice lands alone |
| Reconcile | scheduled `POST /api/fiber/reconcile` (cron-secret protected) re-reads node evidence into durable records | Holds survive restarts; node truth wins over local optimism |
| Assets | `udt_cfg_infos` + matching-channel validation (`assetMatches`), decimals/type-script config | CKB today, RUSD/xUDT by configuration — readiness is measured, not asserted |

### The route, start to finish

Sender reserves quote → receiver node issues hold invoice → payer sends through the funded channel → TLC held on receiver (`Received`) → family claims (capability checked) → preimage settles the hold (`Paid`/`Success`) → persistent receipt reconciles both nodes’ evidence. Unclaimed: invoice expiry refunds by protocol; held-but-unsettled TLCs time out under separate, timestamped rules shown on the receipt.

### Live evidence (18 Dec 2026, CKB Pudge testnet, fnn v0.10.1 `d9b6bbd`)

- **Nodes:** receiver `0270b85f…0434ff`, payer `03dd343c…bc249a`; official testnet bootnodes in config, 4 peers observed.
- **Channel:** payer→receiver, 9,000 CKB funding (`…AwaitingChannelReady → ChannelReady` in ~1 min), id `0xc3e3f6a11e90a25852e6ec4c24ecc95d0456acdbeeece4f4d967789eff75855f`. Latest read-back: receiver local **141.15 CKB** / payer local **8,758.85 CKB** — sums to the 8,900 capacity and reconciles every settlement + keysend since funding.
- **Funding:** faucet claims 710867 / 710868 (100,000 CKB each). Addresses: receiver `ckt1qzda0cr…sztauwjr3enswl80vs5d2knw`, payer `ckt1qzda0cr…s50xwsqw3vrnhkmfh9mt7mg5kt47vt2rjrd67ahcs6j8es`.
- **Settlements observed:** hold invoices `f8648d5c…` (Open→Received→Paid, fee `0x0`), `5ca39a1d…` (full smoke), `7c7a4548…` (current build smoke, 0.79s); keysends `0x717844c2…`, `0x95a2ee13…` (`Success`, fee `0x0`); demo-video send (₹5,000 exact, Hindi claim settled).
- **Parameters read live:** TLC fee proportional `0x3e8` (1000 millionths), auto-accept ≥100 CKB (`0x2540be400`), RUSD whitelisted with auto-accept 1,000,000,000 base units.

## Security model

Preimages are generated per invoice, encrypted at rest with `LANDED_SECRET`, and stripped from every API response (the smoke test asserts no secret-shaped fields in receipts). Claim links carry opaque capabilities; previews are resolved server-side — amounts in a client payload are never trusted. Sender sessions are signed and owner-scoped (history, alerts, keysend budgets, pool contributions). Operator-payer spending is authorization-gated and budget-capped, and restricted to development unless an access key is configured. RPC binds loopback only; no keys exist in this repository (`.data/` + `.env.local` are git-ignored, mode 600). Full detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Live and mocked

| Surface | Live (local nodes) | Hosted demo deployment |
| --- | --- | --- |
| Quotes | Live CoinGecko market data, server-reserved | Same |
| Hold invoice + payment | Real fnn invoice, real channel TLC | Simulated payment, labelled in UI |
| Claim settlement | Real `settle_invoice`, node-confirmed `Paid` | Simulated settlement, labelled |
| Keysend | Real keysend, fee `0x0` observed | Simulated, labelled with persisted receipt |
| Receipts / history / alerts / pools | Durable SQL records | Same code paths on demo data |
| Fiat cash-out | — | Sandbox-labelled partner roadmap (never presented as connected) |

## Measured results

| Measurement | Result (18 Dec 2026) |
| --- | --- |
| Unit tests | **84 passed** (`pnpm test`) |
| Browser e2e (desktop + mobile) | **12 passed** (`pnpm test:e2e`) |
| Live smoke (current build) | `7c7a4548…` settled, receiver `Paid` / payer `Success`, **0.79s** paid→settled |
| Hold-invoice lifecycle | `Open → Received → Paid` observed at RPC level; instant claim correctly returned *“Invoice is still open”* and settled on retry |
| Negative results | Unpaid claim rejected · cancelled invoice exposes no claim link · invalid request amounts unshareable · receipt secret-leak assertion passes |
| Keysend | 2 live tips `Success`, fee `0x0`, ~1s |
| Channel | 9,000 CKB funded → `ChannelReady`; balances reconcile to the shannon after every run above |

## Tests

```bash
pnpm install --frozen-lockfile
pnpm setup:local                 # private local config (.env.local + .data/secret, mode 600)
pnpm test                        # 84 unit tests: money rounding, CKB hash vectors, ownership,
                                 # terminal-state regressions, live-failure semantics,
                                 # concurrent sends, pools, alerts, security
pnpm exec playwright install chromium
pnpm test:e2e                    # 12 browser tests: funded claim + receipt + durable history,
                                 # cancel safety, pool funding across sessions, alert inbox hit,
                                 # keysend persistence — desktop and mobile
pnpm typecheck && pnpm lint && pnpm build
pnpm fiber:smoke                 # against a running app: small live payment + clean-receipt proof
```

## Screens

<p align="center">
  <img src="docs/screenshots/home.png" alt="Home: live quote widget with percentile meter" width="49%">
  <img src="docs/screenshots/request.png" alt="Request from home: exact-amount link, WhatsApp share, keysend tip" width="49%">
</p>
<p align="center">
  <img src="docs/screenshots/pool.png" alt="Family pool: shared goal with contribution progress" width="49%">
  <img src="docs/screenshots/node.png" alt="Fiber node status: live pubkeys, ChannelReady channel, RUSD whitelist" width="49%">
</p>

## Run it yourself

**Demo mode (2 minutes, no nodes):**

```bash
pnpm install --frozen-lockfile
pnpm setup:local
pnpm dev            # http://localhost:3000 — simulated payment, labelled in the UI
pnpm fiber:smoke    # optional: end-to-end proof on the demo deployment
```

**Live testnet (two fnn v0.10.1 nodes):** follow [docs/FIBER-LIVE.md](docs/FIBER-LIVE.md) — install fnn, generate node keys locally, fund from the Pudge faucet, connect payer→receiver, open a channel, then:

```bash
FIBER_MODE=live FIBER_RPC_URL=http://127.0.0.1:8227 \
FIBER_PAYER_RPC_URL=http://127.0.0.1:8237 pnpm start
curl -s localhost:3000/api/fiber/node   # readiness, channels, asset match
```

Key settings (full list in `.env.example`): `FIBER_MODE`, `FIBER_RPC_URL`, `FIBER_PAYER_RPC_URL`, `FIBER_ASSET` + decimals/type-script for xUDT, `LANDED_SECRET`, `LIBSQL_URL`, `FIBER_PAYER_ACCESS_KEY` + budgets, `CRON_SECRET`, `ALERT_WEBHOOK_URL`.

## Repository

- `app/` — pages and API routes (quotes, invoices, claim, pools, keysend, alerts, reconcile, node)
- `components/` — SendFlow, ClaimFlow, RequestFlow, PoolFlow, KeysendTip, Receipt, FeeRace, node status
- `lib/fiber/` — fnn RPC client, asset handling, service layer, durable store, CKB hash
- `lib/` — quotes, security/sessions, database (libSQL), alerts, corridors
- `scripts/` — `setup-local.mjs`, `fiber-setup.sh`, `fiber-smoke.mjs`, `fiber-addresses.mjs`
- `test/` — 84 unit tests + Playwright e2e (desktop/mobile)
- `docs/` — [Architecture](docs/ARCHITECTURE.md) · [Business](docs/BUSINESS.md) · [Fiber Live](docs/FIBER-LIVE.md) · [Video script](docs/VIDEO.md)
- [JUDGES.md](JUDGES.md) — five-minute judge path · [`demo-video.mp4`](demo-video.mp4) — live recording

## Lineage

CoinGecko quote foundations are adapted from the author’s own earlier open-source remittance prototype ([LSUDOKO/landed](https://github.com/LSUDOKO/landed), MIT). The Fiber core — encrypted hold invoices, capability claims, durable receipts, pools, keysend, alerts, node operations and the full test suite — was built new for this hackathon in December 2026. License: MIT (`LICENSE`).
