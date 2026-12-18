# Business case

## Problem, measured

- Global average cost of sending $200 home: **6.36%** (World Bank Remittance Prices Worldwide) — mostly hidden in the FX margin, so senders cannot see what their family loses.
- India is the world’s largest remittance recipient (about $125B+ a year recently, World Bank/KNOMAD), yet the sender still cannot answer one question before sending: *“exactly how much will they get?”*

## Audience (initial, narrow)

- **Sender:** Gulf/Singapore-based Indian and Indonesian workers sending monthly, comfortable on WhatsApp, often new to crypto. They hold AED/SGD/USD — Landed shows their cost in *their* currency.
- **Receiver:** family at home on a low-end Android. They must need nothing: no wallet, no app, no gas — a WhatsApp link and a claim code, in Hindi/Bahasa.

## Product-market fit hypothesis

The wedge is not “cheaper crypto”. It is **certainty**: exact landed amount, rate-locked 15 minutes, fee printed before paying, settled in seconds by hold invoice, proof receipt the family can re-open forever. Banks move money in days with an unknown final amount; Landed makes the final amount the headline.

## Model and unit economics (example, $200 send)

| | Bank/agent (global avg) | Landed over Fiber |
|---|---|---|
| Total cost | ~$12.72 (6.36%) | $1.50 fee (0.75%) |
| Receiver gets | amount after hidden margin | exact quoted amount, locked |
| Time | days | seconds (pay → claim settle) |

Revenue per send ≈ $1.50 at $200. Costs in production: channel liquidity/LSP operations, CoinGecko API tier, hosting, cash-out partner’s per-payout fee (negotiated; the customer-facing 0.75% must absorb it or the partner fee is a disclosed line). Testnet demo costs are zero-value by design.

## Go-to-market

1. **Request-from-home links are the viral loop**: the receiver creates the link (amount + reason), the sender pays it — every request recruits one new sender.
2. **Diaspora community distribution**: hometown/Kerala/Gulf WhatsApp and Telegram groups, worker associations, remittance shops’ referral codes — where trust already lives.
3. **Corridor-by-corridor**: AED→INR first (your sender currency, largest corridor), then SGD→IDR, then the already-built TRY/BRL corridors. New corridor = config (`lib/corridors.ts`), not new code.

## Validation plan (targets, not yet findings)

- 3–5 sender conversations (Dubai/Singapore workers): would you trust a link over your bank app? what fee/day matters?
- One unaided end-to-end send observed start-to-finish (sender + receiver, no help).
- The biggest risks, stated plainly: receiver cash-out partnerships take calendar time; crypto-wallet friction for senders (mitigated by in-browser payer in live setup); incumbent apps’ distribution.

## Roadmap

1. Live mainnet corridor with RUSD settlement + licensed cash-out partner (INR bank/UPI sandbox today).
2. Recurring monthly sends with one-tap approval; server-side alerts over WhatsApp.
3. Multi-contributor pool settlement to one hold invoice (demo ledger today).
4. Corridors: Philippines, Nigeria, Pakistan — same config pattern.

## Validation log

### Team self-test — live Fiber testnet, 2026-12-18 (internal, NOT external user evidence)

Run by the author against local fnn v0.10.1 nodes (see README *Live evidence*):

- Quote AED→INR exact-amount → rate lock → hold invoice `5ca39a1d…` → payer `send_payment` → receiver `settle_invoice` → **settled**, paid in 1.0s (script: `scripts/fiber-smoke.mjs`, result `SMOKE OK`).
- Hold-invoice lifecycle observed at RPC level: `Open → Received (TLC held) → Paid`; payer `get_payment` → `Success`, fee `0x0`, preimage revealed only after settle. One instant claim correctly returned fnn’s *“Invoice is still open”* and succeeded on retry seconds later.
- Keysend tips: `0x717844c2…` and `0x95a2ee13…`, both `Success`, fee `0x0`.
- Channel balances reconcile exactly (receiver local 35.44 CKB = 25.19 + 7.25 + 2 + 1).

This proves the rails work. It does **not** prove a stranger can use it unaided — that is the next entry’s job.

### External unaided test — issued 2026-12-18, outcome pending

A small test claim link (₹500, demo mode on the hosted deployment — no real funds) was issued privately by the author to a family member, with only this instruction: *“Money was sent to you — claim it.”* No coaching during the attempt.

Log verbatim when reported (do not edit quotes):

- Tester: first name + role (e.g. “Mum, Lucknow, Android phone”):
- Completed unaided? (Y/N, minutes taken, where they hesitated):
- Verbatim feedback:
- Would you use this instead of your bank app for monthly money? (verbatim):
- Price reaction to the printed 0.75% fee (verbatim):

### User conversations

Target: 3–5 sender conversations (Dubai/Singapore workers). Status: **not yet conducted** — recorded here as a target, not a finding. First conversation slots are listed in the project tracker; entries will be added verbatim above as they happen.
