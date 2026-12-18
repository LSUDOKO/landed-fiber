<p align="center"><img src="public/brand/banner.svg" alt="Landed — Fiber testnet transfer prototype" width="100%"></p>

# Landed — indicative FX, private Fiber claims, persistent receipts

**Show Me the Use Case: Fiber Network Product Hackathon · Nervos CKB**

Landed explores a WhatsApp-native transfer flow for workers abroad and family at home. It compares CoinGecko market references, converts sender currency, calculates upward-rounded exact targets after a quoted 0.75% fee, and uses Fiber hold invoices for conditional testnet payment.

**The existing [demo video](demo-video.mp4) is unchanged.** It records an earlier live fnn flow; see the current judge path in [JUDGES.md](JUDGES.md).

## What works in the code

| Feature | Implementation and boundary |
|---|---|
| Server quotes | Owned 15-minute reservations; sender FX conversion and exact-target rounding; indicative, not executable or guaranteed FX |
| Hold payment | Encrypted random preimage and CKB personalized Blake2b hash; invoice funding from a wallet or authorized operator test node |
| Private claim | Opaque authenticated capability; unpaid, cancelled and expired claims rejected; receiver Paid confirms settlement |
| Recovery | Durable SQL records, atomic revisions, restart-safe claim access, normalized evidence and owned history |
| Wallet payment | Actual Fiber invoice string/QR and automatic receiver payment detection; no operator payer required for external wallet funding |
| Keysend | Asset-aware, owner-scoped idempotent attempts, spending limits and persisted tip status; destination is the operator receiver |
| Family pools | Shareable across browsers; distinct contribution invoices; only received funds count; coordinated, not protocol-atomic settlement |
| Alerts | Persistent subscriptions and inbox; protected scheduled checks and optional HTTPS webhook delivery when configured |
| Recipient UX | English, Hindi and Bahasa Indonesia; explicit pending, failed and unavailable payout states |
| Asset readiness | Matching funded CKB/xUDT channel validation, configurable decimals/type script and separately reported storage readiness |

## Important limits

- No exchange trade, stablecoin redemption, bank transfer or UPI payout is connected. Fiat amounts are indicative estimates.
- The operator controls the receiver node and encrypted claim preimages. A claim does not credit a personal bank account.
- CKB test payments use **1 USD-equivalent = 1 CKB**, not a real market conversion. xUDT/RUSD needs actual token configuration and a funded matching channel; whitelisting is insufficient.
- Live mode never silently falls back to simulated success. Uncertain sends remain pending and are never blindly resent. A quote reservation, unpaid invoice expiry and held TLC timeout are distinct.
- The quoted fee is an accounting allocation within the invoice, not a separately routed on-chain fee. Provider, trading and unknown withdrawal costs are not guaranteed by the 0.75% quote.
- Browser sessions are anonymous and signed. Preserve the cookie for owned history; preserve database and encryption key together for outstanding holds.
- The earlier hosted Vercel deployment has not been upgraded/configured by this local implementation. Use `/api/fiber/node` to inspect actual readiness. GitHub push alone does not establish a working public deployment.

## Run locally

```bash
pnpm install --frozen-lockfile
pnpm setup:local             # Preserves existing env files and development encryption keys
pnpm dev
# Separate terminal, against the running app:
pnpm fiber:smoke
```

Default demo mode explicitly simulates payment. For live fnn configuration, wallet payment, assets and hosting, follow [docs/FIBER-LIVE.md](docs/FIBER-LIVE.md). `.env.example` lists all settings; never commit real credentials.

## Verify

```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

Unit tests cover money rounding, crypto, persistent revisions, ownership, terminal-state regressions, live failure semantics, concurrent sends, pools and alerts. Playwright launches the real application on desktop/mobile with explicitly non-production deterministic market fixtures. `pnpm fiber:smoke` makes a small payment on a running approved testnet setup and checks confirmed settlement and sanitized receipts.

## Fiber is load-bearing

1. Server creates `new_invoice` with a payment hash and no preimage, so payment is held.
2. Wallet/operator payer sends through a funded Fiber channel.
3. `get_invoice` Received confirms the hold; `settle_invoice` reveals the preimage only after authenticated claim authorization.
4. Receiver Paid confirms the transfer; persistent receipts retain node evidence.
5. Keysend uses a second invoice-free primitive. Pools coordinate multiple held contribution invoices. xUDT paths use `udt_type_script` and correct base units while network currency remains `Fibt` on testnet.

On 18 December 2026, the updated application passed 84 unit tests and 12 desktop/mobile browser tests. A real 0.10 CKB testnet smoke transfer observed receiver Paid and payer Success in about 0.81 seconds. Browser checks also verified payment initiated outside the app, mobile claiming, live keysend, unpaid cancellation and claiming a paid hold after an app restart. These are internal tests, not stablecoin funding, public deployment or customer traction evidence.

## Operations and submission

- [JUDGES.md](JUDGES.md): current reproducible judge path and explicit mocked boundaries.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): ownership, state transitions, encryption, persistence, asset and timeout semantics.
- [docs/FIBER-LIVE.md](docs/FIBER-LIVE.md): live/local setup and required hosting configuration.
- [docs/BUSINESS.md](docs/BUSINESS.md): audience, hypotheses, risks and validation plan, not invented user findings.
- `scripts/setup-local.mjs`: safe local bootstrap.
- `scripts/fiber-smoke.mjs`: small app-level payment proof.
- Schedule protected `/api/fiber/reconcile` and `/api/alerts/check` with a configured cron credential. Optional webhook consumers must deduplicate alert IDs.

Remaining external prerequisites are remote libSQL and a stable encryption key for Vercel, private access to hosted fnn nodes, a funded matching RUSD/xUDT channel for token verification, and a licensed provider for actual fiat payout. Team details, real audience interviews, acquisition evidence, hosted readiness and final CKBoost submission require the project owner's input. Video work and eligibility review remain deferred as requested.

## Lineage

The CoinGecko quote engine is adapted from the author’s own earlier open-source remittance prototype ([LSUDOKO/landed](https://github.com/LSUDOKO/landed), MIT). Everything Fiber — hold-invoice settlement, keysend, rate lock, claim/request/pool flows, node operations, and this documentation — was built new for this hackathon in December 2026. License: MIT (`LICENSE`).
