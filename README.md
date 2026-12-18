<p align="center"><img src="public/brand/banner.svg" alt="Landed — money home over Fiber Network: Dubai sender node to Lucknow receiver node through a rate-locked hold invoice" width="100%"></p>

# Landed — send money home over Fiber, see exactly what lands

**“Show Me the Use Case”: Fiber Network Product Hackathon · Nervos CKB**

Sending money home costs **6.36% on average** globally (World Bank Remittance Prices Worldwide), mostly hidden in the exchange rate. Landed shows the exact amount your family gets — ranked live across the destination country’s exchanges — **locks that rate for 15 minutes in a Fiber hold invoice**, and settles in seconds when they claim. Landed’s own fee is **0.75%**, printed on the quote before anything moves. There is no second fee at claim.

**▶ Demo video:** [`demo-video.mp4`](demo-video.mp4) (82s, recorded against the live fnn nodes below — real quote → hold invoice → pay → Hindi claim → settle → receipt → node status → keysend).

Hero corridor: **Dubai → India (AED → INR)**: a worker abroad sends in the currency they earn in; family in Lucknow claims in rupees on a Hindi, no-wallet page. Also built in: SGD → IDR, EUR/USD → TRY, USD/EUR → BRL.

<p align="center">
  <img src="docs/screenshots/send.png" alt="Send flow: AED to INR quote with fee race ($12.72 bank average vs $1.50 Landed)" width="49%">
  <img src="docs/screenshots/node.png" alt="Live Fiber node status: receiver and payer fnn v0.10.1 nodes, ChannelReady channel, RUSD whitelist" width="49%">
</p>

## How this project maps to the judging criteria

*Each row states what judges scan for, then shows the shipped evidence — feature, screen, or runnable check — rather than claiming the point.*

| Judging criterion | What judges look for | Evidence in Landed | Verify in <1 min |
|---|---|---|---|
| **Functional completeness** | A working product, not a proposal | Quote → rate-lock → hold invoice → pay → claim → receipt, plus request links, family pool, keysend tip, alerts, history. Every flow runs against live fnn nodes today (see *Live evidence* below); the same UI runs labelled demo mode when no node is configured | `node scripts/fiber-smoke.mjs` (create→pay→claim→settled) |
| **User flow and experience** | One understandable job, no dead ends | One persona story end-to-end (Ravi in Dubai → Amma in Lucknow): exact-amount mode, 15-min lock chip with countdown, settlement timer, WhatsApp share, cancel-before-pay, expiry refund notice, persistent receipt | `/send`, then incognito `/c?code=…` |
| **Relevance to Fiber Network and CKB** | Fiber is load-bearing, not a checkout badge | Funds move only through a payment channel; the claim *is* a hold-invoice settlement (`settle_invoice` releases the preimage we alone hold). Keysend tips use a second, invoice-free Fiber primitive. RUSD is whitelisted on both nodes (`udt_cfg_infos`) for production settlement | `/node` page + `GET /api/fiber/node` |
| **Technical soundness** | Correct handling of money edge cases | Blake2b-person payment hashes (verified vs Python `hashlib`), state machine `held→paid→settled / expired→refunded`, idempotent pay & claim, “still open” settle-retry polling, no-blind-retry errors, in-flight payment never re-sent | `test/unit/ckbHash.test.ts`, `docs/ARCHITECTURE.md` |
| **User friendliness** | A non-expert recipient succeeds unaided | Receiver needs no wallet/app/keys: WhatsApp link → Hindi claim page → settle. Sender needs no wallet install (payer node in this build; in-browser node is the production path). Numbers in ₹ with Indian locale formatting | `/c` in incognito, switch to हिन्दी |
| **Market viability** | Real pain, reachable users, a revenue line | Remittance at 6.36% average cost; India is the world’s largest remittance recipient (~$125B+/yr, World Bank/KNOMAD). Revenue = printed 0.75% fee (≈$1.50 per $200). Distribution = request-links + diaspora WhatsApp groups. Validation log with real test evidence: `docs/BUSINESS.md` | `docs/BUSINESS.md` |
| **Documentation quality** | Judges can run and verify everything | This README (criteria map + live evidence), `JUDGES.md` 5-minute path, `docs/ARCHITECTURE.md` (Mermaid + state machine), `docs/FIBER-LIVE.md` (node setup), `docs/VIDEO.md`, `scripts/fiber-setup.sh`, `scripts/fiber-smoke.mjs` | Start at `JUDGES.md` |
| **Practical usefulness** | Output usable in the real workflow today | Exact INR amount guaranteed by rate-lock; receipt `/r/[paymentHash]` as permanent proof; request-from-home for recurring family needs; monthly history; server-side rate alerts for cron | `/request`, `/r/<hash>`, `/api/alerts/poll` |
| **Potential for further development** | Credible next steps, config-speed expansion | New corridor = one config entry (`lib/corridors.ts`); production = RUSD settlement (whitelisted) + licensed cash-out partner + recurring sends. Roadmap with explicit not-yet-built boundaries | `docs/BUSINESS.md` roadmap |

**Honest limits (here, not buried):** the hosted deployment runs in demo mode (no RPC keys on Vercel); live settlement runs on the two local fnn nodes below and is what the video shows. Receiver cash-out to bank/UPI is a licensed-partner roadmap item with a sandbox-labelled button. Invoice records are an in-memory store for the demo; claim codes carry the public payload so demo claims survive restarts.

## Deep Fiber integration (the core of this project)

Landed is built around three Fiber primitives, each exercised live on testnet — plus the channel infrastructure underneath them.

| Primitive | How Landed uses it | Why it matters here |
|---|---|---|
| **Payment channels (CKB-funded)** | Payer node opened a **9,000 CKB** channel to the receiver (LSP-side) node; both report `ChannelReady` on `/node`. Receiver auto-accepts ≥100 CKB (`0x2540be400` shannons, fnn default) | Off-chain, near-instant, near-free movement — the rail the whole product stands on |
| **Hold invoices (conditional payment)** | Invoice created with `payment_hash = blake2b-256(preimage, person="ckb-default-hash")`. Sender pays → TLC held (`Received`) → receiver claim reveals the preimage via `settle_invoice` → `Paid`. Unclaimed invoices expire and refund | Money locks until family claims; expiry auto-refunds. Escrow behaviour without custody |
| **Keysend (invoice-free)** | `send_payment {target_pubkey, amount, keysend: true}` for instant tips (`/request` page) | Works invoice-free for small “thank-you” sends; settles in ~1s, fee `0x0` observed |
| **Multi-asset (xUDT)** | Both nodes whitelist **RUSD** (`udt_cfg_infos: [RUSD]`, auto-accept 1,000,000,000 base units). Demo invoices denominate testnet CKB (1 USD = 1 CKB); production flips the `currency` field to the stablecoin | Fiber’s multi-asset design is one config away, stated plainly instead of faked |

RPC surface (`lib/fiber/client.ts`, params array-wrapped per fnn convention):

| Landed endpoint | fnn method | Notes |
|---|---|---|
| `POST /api/fiber/invoices` | `new_invoice {amount, currency:"Fibt", description, expiry, payment_hash}` | Returns `invoice_address` (`fibt1…`); our preimage is generated server-side and never serialised |
| `POST /api/fiber/invoices/pay` | payer `send_payment {invoice}` → poll receiver `get_invoice` until `Received` | Skips re-send if a payment is already `Inflight`; timeout says *check status*, never “pay again” |
| `POST /api/fiber/claim` | receiver `settle_invoice {payment_hash, payment_preimage}` | Retries while fnn says *“Invoice is still open”* (observed live), then settles |
| `POST /api/fiber/invoices/cancel` | `cancel_invoice` | Sender-side cancel before payment |
| `POST /api/fiber/keysend` | payer `send_payment {target_pubkey, amount, keysend:true}` → poll `get_payment` | Returns hash, status, fee, seconds |
| `GET /api/fiber/node` | both nodes `node_info` + `list_channels` | The `/node` page and judges’ one-curl health check |
| `GET /api/fiber/invoices/[hash]` | receiver `get_invoice` + payer `get_payment` | Receipt shows what *both nodes* say, live |

```mermaid
sequenceDiagram
  participant S as Sender (Dubai)
  participant API as Landed API
  participant P as Payer fnn
  participant R as Receiver fnn (LSP)
  participant F as Family (Lucknow)
  S->>API: quote + lock rate (15m)
  API->>R: new_invoice(payment_hash = ckbHash(preimage))
  R-->>API: invoice_address fibt1…
  S->>API: pay
  API->>P: send_payment(invoice)
  P->>R: TLC held (invoice Received)
  API-->>S: claim link (WhatsApp)
  F->>API: claim code
  API->>R: settle_invoice(preimage)
  R-->>F: settled panel + receipt /r/[hash]
  Note over R: unclaimed → expiry → refund to sender
```

### Live evidence (captured 18 Dec 2026, CKB Pudge testnet, fnn v0.10.1 `d9b6bbd`)

- **Nodes:** receiver pubkey `0270b85f…0434ff`, payer pubkey `03dd343c…bc249a` — both live on the [/node](/node) page with `ChannelReady` channel `0xc3e3f6a1…755f`, auto-accept ≥100 CKB, TLC fee parameter `0x3e8`, RUSD whitelisted.
- **Funding:** 100,000 testnet CKB claimed per node via the public faucet API (`faucet-api.nervos.org/claim_events`, ids 710867/710868); balances confirmed on-chain. Funding addresses: receiver `ckt1qzda0cr…sztauwjr3enswl80vs5d2knw`, payer `ckt1qzda0cr…s50xwsqw3vrnhkmfh9mt7mg5kt47vt2rjrd67ahcs6j8es`.
- **Channel:** payer → receiver, 9,000 CKB funding (`AwaitingTxSignatures → AwaitingChannelReady → ChannelReady` in ~1 min). Balances reconcile to the shannon: receiver local **35.44 CKB** = 25.19 + 7.25 (two hold settlements) + 2 + 1 (two keysends).
- **Hold invoice lifecycle (observed):** `Open → Received` (TLC held, payer `Inflight`) → claim retry hit fnn’s *“Invoice is still open”* → seconds later `settle_invoice` → receiver `Paid`, payer `Success` with fee `0x0` and the preimage revealed — exactly the pay-to-unlock semantics the product sells.
- **Keysend (observed):** `0x717844c2…` and `0x95a2ee13…`, both `Success`, fee `0x0`, ~1s.
- **Hash correctness:** `test/unit/ckbHash.test.ts` pins blake2b-person output against Python `hashlib` vectors — the bug class (“sha256 instead of CKB hash”) that silently breaks settlement is covered by a test.

### Operations

- `scripts/fiber-setup.sh` — idempotent two-node launch (keys generated locally at `~/fiber/<node>/ckb/key`, mode 600, never printed or committed; password in `~/fiber/.env.local`).
- `scripts/fiber-smoke.mjs` — full app-level proof: quote → create → pay → claim → receipt, in demo or live mode.
- `docs/FIBER-LIVE.md` — node install/config/funding/channel checklist for reproducing this setup.

**Custody, stated plainly:** in this build the payer node is operated by Landed (demo payer, labelled in the UI) and the preimage is held by our server until claim. That is a deliberate demo topology — the production path is sender-side wallets/browser nodes paying receiver invoices, with the same hold-invoice semantics. RPC binds loopback only; no keys exist in this repo.

## Product features

- **Ranked live quotes** per corridor with verified-fee handling (“not included” instead of invented numbers) and a 90-day rate percentile (“good day to send?” meter)
- **They get exactly** reverse quoting, rounded up so the receiver never lands short
- **Rate lock (15 min)** with live countdown; expiry unlocks safely with nothing charged
- **Fee race**: bank-average cost (World Bank 6.36%) vs Landed’s printed 0.75% for the same send
- **Hold-invoice claim** with Hindi/Bahasa receiver page — no wallet, no app, no gas to prepay; sandbox-labelled bank/UPI cash-out
- **Request from home**: exact-amount invoice link with reason, WhatsApp-native sharing, QR
- **Family pool**: siblings chip into one goal; one hold invoice settles it when full (demo contributor ledger on-device, labelled)
- **Keysend tips**, **server-side rate alerts** (`/api/alerts/poll` for cron), **My links** history, permanent **receipts** (`/r/[paymentHash]`) showing both nodes’ views

<img src="docs/screenshots/home.png" alt="Landed home: live INR quote widget" width="49%">
<img src="docs/screenshots/request.png" alt="Request from home: exact amount link with WhatsApp share and keysend tip" width="49%">

## Run it

```bash
pnpm install
pnpm dev    # UI only (demo mode) — http://localhost:3000
pnpm test   # 27 tests incl. CKB-hash vectors
pnpm typecheck && pnpm lint && pnpm build
node scripts/fiber-smoke.mjs        # needs a running app; live with FIBER_RPC_URL set
```

Verify without a wallet:

```bash
curl -s localhost:3000/api/fiber/node                        # live nodes, channels, balances
curl -s "localhost:3000/api/quote?fiat=INR&amount=200"        # ranked live routes
curl -s "localhost:3000/api/alerts/poll?fiat=INR&target=84"   # server-side alert check
```

Environment: `COINGECKO_API_KEY` (optional), `FIBER_RPC_URL`, `FIBER_PAYER_RPC_URL` (live mode), `NEXT_PUBLIC_SITE_URL`. Copy `.env.example`.

## Roadmap

1. Mainnet corridor with **RUSD settlement** (already whitelisted on both nodes) + licensed INR cash-out partner.
2. Sender-side wallets / in-browser Fiber node (removes the demo-payer custody).
3. Recurring monthly sends with one-tap approval; multi-contributor pool settlement to a single hold invoice.
4. More corridors (PH, NG, PK) — config-only additions in `lib/corridors.ts`.

## Lineage

The CoinGecko quote engine is adapted from the author’s own earlier open-source remittance prototype ([LSUDOKO/landed](https://github.com/LSUDOKO/landed), MIT). Everything Fiber — hold-invoice settlement, keysend, rate lock, claim/request/pool flows, node operations, and this documentation — was built new for this hackathon in December 2026. License: MIT (`LICENSE`).
