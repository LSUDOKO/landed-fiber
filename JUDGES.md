# Landed: a five-minute judge path

The hosted interface may still reflect an earlier deployment. Check `/api/fiber/node`: `mode` is not a readiness guarantee; `ready`, `persistence` and matching-asset channels show what is available. Live Fiber verification can run locally as permitted by the brief.

## 1. Inspect indicative prices

Open `/` and compare INR market references. Rates have CoinGecko provenance. Exchanges are data sources, not payout partners; unknown fees are disclosed.

## 2. Request an exact-target quote

Open `/send?fiat=INR&exact=100`. Reserve an indicative quote for 15 minutes. Review converted sender cost, upward-rounded fee and recipient estimate. This does not guarantee a bank payout or executable FX rate.

## 3. Fund the hold

Create the invoice. In demo mode use **Simulate payment**; in live mode pay the displayed Fiber invoice from a wallet or an authorized operator test node. Only a received payment enables a shareable private claim link. Cancelling an unpaid invoice does not pretend to refund money.

## 4. Claim in another browser

Open the private claim link in an incognito window. **Check claim**, then **Claim it now**. Try Hindi and Bahasa Indonesia. Settlement is confirmed only after the receiver node reports Paid. Bank/UPI payout is explicitly unavailable. Open the persistent receipt and inspect normalized node evidence and the timeline; raw preimages are never exposed.

## 5. Try the other working paths

- `/request`: validate an amount and share a request that prefills the send flow.
- `/pool`: create a shared goal, open the contributor link in another browser, create and pay distinct contributions, then use the secret recipient link for coordinated settlement. It is not protocol-atomic.
- `/request`: keysend tips use persisted idempotency and target the operator receiver node.
- Rate alerts persist on the server and show hits in the inbox. Protected cron and an optional webhook enable background delivery only when configured.
- `/history`: owned records survive server restarts; keep the sender cookie for access.

## Reproduce

```bash
pnpm install --frozen-lockfile
pnpm setup:local
pnpm dev
# In another terminal:
pnpm fiber:smoke
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
pnpm typecheck && pnpm lint && pnpm build
```

## Verified on 18 December 2026

- 84 unit tests and 12 desktop/mobile application tests passed.
- A 0.10 CKB testnet transfer confirmed receiver Paid and payer Success; the smoke test recorded about 0.81 seconds from held payment to settlement.
- Live browser checks verified external payment detection, mobile claim/receipt, keysend and unpaid cancellation.
- A funded hold survived an app restart and was claimed using the same database and encryption key.
- Production compilation passed. Public hosted configuration and RUSD funding are separate prerequisites.

## Explicit limitations

Demo payments are simulations. CKB live tests use a disclosed 1 USD-equivalent = 1 CKB mapping, not stablecoins. xUDT configuration is implemented but requires a funded matching token channel to verify. The operator controls the receiver node. No exchange trade, fiat payout, guaranteed FX lock, external customer traction or mainnet readiness is claimed. The existing demo video is unchanged.
