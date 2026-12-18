# Landed — send money home over Fiber, see exactly what lands

**Built for “Show Me the Use Case”: Fiber Network Product Hackathon (Dec 2026).**

Sending money home costs **6.36% on average** globally (World Bank Remittance Prices Worldwide), mostly hidden in the exchange rate. Landed shows the exact amount your family gets — from live CoinGecko order books — locks that rate for 15 minutes in a **Fiber hold invoice**, and settles in seconds when they claim. Landed’s own fee is **0.75%**, printed on the quote before you pay. No second fee at claim.

Hero corridor: **Dubai/India (AED → INR)** — a worker abroad sends in the currency they earn in; their mother in Lucknow claims in rupees on a Hindi, no-wallet page. Also live: Singapore → Indonesia (SGD → IDR), EUR/USD → Türkiye, USD/EUR → Brazil.

## The flow

1. **Quote** — every exchange in the destination country ranked by what actually arrives, fees included where verified. A 90-day percentile meter says whether today is a good day to send.
2. **They get exactly** — or work backwards: type the rupees needed (school fees), get the exact send amount, rounded up so they never land short.
3. **Rate lock** — the quote freezes for 15 minutes. The fee-race card shows the same send at bank-average cost vs Landed’s 0.75%.
4. **Hold invoice** — funds lock in a Fiber hold invoice keyed by `payment_hash`. The sender pays over Fiber (in-browser demo payer in demo mode; a real fnn payer node in live mode). A timer shows settlement seconds.
5. **Claim** — receiver opens the link (WhatsApp-friendly), pastes the claim code, and settles — Hindi/Bahasa, no wallet, no app. Unclaimed invoices expire and refund automatically.
6. **Receipt** — `/r/[paymentHash]` is permanent proof: hash, rate at send, landed amount, seconds taken, savings vs the bank average. Re-opening never re-charges.

Plus: **request-from-home** links (“₹5,000 for medicine” → exact-amount invoice link), a **family pool** (siblings chip into one goal; it settles only when full), **server-side rate alerts** (`GET /api/alerts/poll?fiat=INR&target=84.5` for cron), and a **My links** history with monthly grouping.

```mermaid
flowchart LR
  Sender[SEND] -->|live CoinGecko quote| Lock[Rate lock 15m]
  Lock -->|new_invoice payment_hash| Hold[Fiber hold invoice]
  Hold -->|send_payment| Paid[Paid in seconds]
  Paid -->|WhatsApp claim link| Family[Receiver claim page]
  Family -->|settle_invoice preimage| Settled[Settled to receiver node]
  Settled --> Receipt[Receipt /r/paymentHash]
  Hold -.->|expiry, unclaimed| Refund[Auto refund]
```

## Fiber integration

| Step | fnn RPC (live mode) | Our endpoint |
|---|---|---|
| Create hold invoice | `new_invoice` with our `payment_hash` | `POST /api/fiber/invoices` |
| Pay | `send_payment` (payer node) | `POST /api/fiber/invoices/pay` |
| Claim = settle | `settle_invoice(preimage)` | `POST /api/fiber/claim` |
| Status / receipt | `get_invoice`, `get_payment` | `GET /api/fiber/invoices/[paymentHash]` |
| Node health | `node_info` | `GET /api/fiber/node` |

The preimage is generated server-side and never leaves it: the receiver’s claim is what releases settlement. Payment and claim are idempotent — re-paying or re-claiming returns status, never a second charge. On node errors the UI says “check status, don’t pay again blindly” instead of inviting a duplicate payment.

**Modes:** with `FIBER_RPC_URL` unset the app runs in clearly-labelled **demo mode** (hosted UI, simulated payer/settlement — the norm for a hosted demo whose Fiber nodes run locally, per the hackathon brief). Set `FIBER_RPC_URL` (+ `FIBER_PAYER_RPC_URL`) to running testnet fnn v0.10.1 nodes for live settlement; the UI badge flips to “Live Fiber testnet”. Demo amounts map 1 USD = 1 testnet CKB; production settlement targets a stablecoin asset (RUSD) — one config value in `new_invoice`. See [docs/FIBER-LIVE.md](docs/FIBER-LIVE.md).

## Business in one paragraph

Revenue = the printed 0.75% fee (≈$1.50 on a $200 send), zero FX spread (market rate, sourced per number). Initial users: Gulf/Singapore diaspora workers sending monthly to India/Indonesia — reached through community WhatsApp/Telegram groups and hometown associations, where “request from home” links already spread naturally. Cash-out to bank/UPI runs through a licensed partner (roadmap; sandbox-labelled in the demo). Full analysis: [docs/BUSINESS.md](docs/BUSINESS.md).

## Run it

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm test       # 25 unit tests (quote engine on recorded CoinGecko fixtures)
pnpm typecheck && pnpm lint && pnpm build
```

Verify without a wallet:

```bash
curl -s localhost:3000/api/fiber/node                       # demo vs live mode
curl -s "localhost:3000/api/quote?fiat=INR&amount=200"       # ranked routes, live
curl -s "localhost:3000/api/alerts/poll?fiat=INR&target=84"  # server-side alert check
```

## Limits (plainly)

- Default deployment is **demo mode**: no real funds move; settlement is simulated server-side and labelled in the UI. Live testnet settlement needs your own funded fnn nodes (see FIBER-LIVE).
- Invoice records are an in-memory demo store; claim codes carry the public payload so claims survive restarts in demo mode.
- Receiver cash-out to bank/UPI is a partner integration on the roadmap (sandbox-labelled button), not implemented.
- Rates are live mainnet market data; venue trading fees beyond verified withdrawal fees are shown as “not included”, never guessed.

## Lineage

The CoinGecko quote engine is adapted from the author’s own earlier open-source remittance prototype ([LSUDOKO/landed](https://github.com/LSUDOKO/landed), MIT). The Fiber hold-invoice settlement, rate lock, claim/request/pool flows, fee race, and server alerts were built new for this hackathon in December 2026. License: MIT (see `LICENSE`).
