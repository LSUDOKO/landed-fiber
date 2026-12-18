# Landed in five minutes: a guide for judges

Demo video: see the submission on CKBoost (2 minutes, shot script in `docs/VIDEO.md`).
Live UI: hosted deployment linked in the submission. Fiber health: `GET /api/fiber/node` returns `"live": false` (demo mode) or `true` with live node info.

Everything below needs no wallet. “Demo mode” is labelled in the UI wherever it applies; with `FIBER_RPC_URL` set to running fnn testnet nodes the same flows settle for real.

## 1. See what lands (30 seconds)

Home page, corridor **India (INR)**. Type `200`. Notice: the landed figure is after verified fees, venues are ranked with a live-rate “good day?” percentile meter, and “Data by CoinGecko API” provenance names the source of every number.

```bash
curl -s "<host>/api/quote?fiat=INR&amount=200" | head -c 400
```

## 2. They get exactly + the fee race (30 seconds)

`/send` → **They get exactly** → type `5000`. The send amount works itself out (rounded up, never short). The fee-race card shows bank-average cost (World Bank 6.36%) vs Landed’s printed 0.75% for the same send.

## 3. Lock, fund, pay (60 seconds)

Still on `/send`: **Lock this rate for 15 minutes** → **Create Fiber hold invoice** → **Pay**. Watch the countdown chip and the settled-in-seconds line. The invoice shows its `payment_hash` prefix and mode badge.

```bash
# idempotent: paying/claiming twice returns status, never a second charge
curl -s "<host>/api/fiber/node"
```

## 4. Claim it like family (60 seconds)

Open the claim link from step 3 in a private/incognito window (the receiver). Switch to **हिन्दी**. Claim → settled panel + receipt link. The cash-out button is labelled demo/partner — that boundary is shown in the UI, not hidden.

## 5. Request from home + family pool (60 seconds)

`/request`: amount `5000`, reason `medicine` → WhatsApp share link opens `/send` prefilled to the exact amount. `/pool`: add two demo contributions past the target → settle creates one hold invoice for the whole goal.

## 6. Check it without trusting us (60 seconds)

```bash
pnpm install && pnpm test        # 25 passed
pnpm typecheck && pnpm lint      # clean
curl -s "<host>/api/alerts/poll?fiat=INR&target=84"   # server-side alert check
```

## What is mocked (and labelled as such in the product)

- Demo-mode settlement when no fnn node is configured (hosted UI + local/remote nodes is the brief’s expected split)
- Receiver cash-out to bank/UPI (licensed-partner roadmap; sandbox button)
- Family-pool contributor ledger (device-local demo; production = each contributor pays their slice of the same hold invoice)
- 1 USD = 1 testnet CKB demo mapping; production targets RUSD stablecoin settlement
