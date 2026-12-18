<p align="center">
  <img src="public/brand/banner.png" alt="Landed — closer to home, clearer at every step. Authentic Landed brush logo, black-and-ivory theme, and a quote-to-hold-to-claim payment journey." width="100%">
</p>

<h1 align="center">Landed × Fiber Network</h1>
<p align="center"><strong>Family support, made clearer — from the first request to a verifiable payment receipt.</strong></p>
<p align="center">
  <a href="https://landed-fiber.vercel.app">Explore the hosted demo</a> ·
  <a href="https://youtu.be/rzCokLEp5wM">Watch the 3:12 film</a> ·
  <a href="#judge-quick-start">Judge quick start</a> ·
  <a href="#deployment-contracts-and-real-fiber-proof">Deployment and contracts</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#judging-criteria">All nine judging criteria</a> ·
  <a href="#evidence">Proof and screenshots</a>
</p>

> **What exists today:** a working CKB testnet prototype for indicative recipient-amount quotes, Fiber hold invoices, recipient-authorized release, requests, shared family goals, keysend and persistent receipts. **What it is not:** a licensed remittance service, executed FX product, stablecoin-settlement proof or bank/UPI payout system. The public Vercel deployment is **demo mode**; real Fiber settlement has been verified in the **local two-node testnet environment**.

## At a glance

| | Landed today |
|---|---|
| Submission | Show Me the Use Case: Fiber Network Product Hackathon |
| Recorded demo | [Watch on YouTube](https://youtu.be/rzCokLEp5wM) — 3:12 branded film with founder face/voice segments |
| Product thesis | Help families coordinate why money is needed, how much is needed and what actually happened to the payment |
| Working settlement rail | Fiber Network, fnn `0.10.1`, funded CKB testnet channel |
| Frontend / backend | Next.js `16.5.1`, React `19.3.1`, TypeScript, server-side JSON-RPC |
| Durable storage | SQLite locally / libSQL remotely; revision-based state updates |
| Verified asset | CKB, eight decimal places; explicit **1 USD-equivalent = 1 CKB test mapping** |
| Hosted environment | [Vercel demo](https://landed-fiber.vercel.app), not connected live Fiber proof |
| Recorded implementation checks | 84 unit tests, 12 desktop/mobile browser tests, type checking, lint and production build |
| Latest inspected public CI | [Successful run 50359696884](https://github.com/LSUDOKO/landed-fiber/actions/runs/50359696884), public commit `ec4bbcb` |
| Commercial validation | No claimed paying customers, external traction, partnerships or proven product-market fit |
| License / origin | MIT; evolved from the author’s earlier Landed quote-engine prototype |

This README connects **research → product decisions → implementation → verifiable evidence → remaining validation**. Technical test results below were recorded on 18 December 2026; documentation and public readiness checks were refreshed on 19 December 2026. Documentation refreshes are not new payment tests.

## Contents

- [Judge quick start](#judge-quick-start)
- [Deployment, contracts and real Fiber proof](#deployment-contracts-and-real-fiber-proof)
- [The broader problem](#the-broader-problem)
- [Market research and opportunity](#market-research-and-opportunity)
- [Product and user journeys](#product-and-user-journeys)
- [Competition and differentiation](#competition-and-differentiation)
- [Architecture](#architecture)
- [How Fiber is actually used](#how-fiber-is-actually-used)
- [Judging criteria](#judging-criteria)
- [Evidence](#evidence)
- [Business model and go-to-market](#business-model-and-go-to-market)
- [Security, custody and regulation](#security-custody-and-regulation)
- [Roadmap and launch gates](#roadmap-and-launch-gates)
- [Run and verify locally](#run-and-verify-locally)
- [API reference](#api-reference)
- [Submission field coverage](#submission-field-coverage)
- [Repository and media](#repository-and-media)
- [Sources](#sources)

## Judge quick start

### Choose the right environment

1. **See the brand and demo:** open [the public website](https://landed-fiber.vercel.app). For the full story first, [watch the 3:12 film](https://youtu.be/rzCokLEp5wM). Treat hosted transactions as demonstrations, not real settlement.
2. **Check that distinction yourself:** open [the hosted node endpoint](https://landed-fiber.vercel.app/api/fiber/node). The latest inspection returned `live: false`, `mode: "demo"`.
3. **Inspect actual settlement evidence:** open the [local testnet receipt](docs/screenshots/receipt.png), [local node screen](docs/screenshots/node.png), [Fiber setup guide](docs/FIBER-LIVE.md) and [CI run](https://github.com/LSUDOKO/landed-fiber/actions/runs/50359696884).
4. **Reproduce a live payment:** follow [local setup](#run-and-verify-locally), using your own authorized, funded testnet nodes. The smoke command spends a small amount of testnet CKB.
5. **Review the design:** use the rendered [system](docs/assets/system-architecture.png), [payment sequence](docs/assets/payment-sequence.png) and [state/clock](docs/assets/payment-states.png) diagrams. Detailed source-level invariants are in [ARCHITECTURE.md](docs/ARCHITECTURE.md).

### Five-minute review path

| Step | Inspect | What it establishes | What it does not establish |
|---|---|---|---|
| 1 | [Home](docs/screenshots/home.png) and [send](docs/screenshots/send.png) | Actual brand and sender interface | Executed FX or live hosted settlement |
| 2 | [Node screen](docs/screenshots/node.png) | Locally configured fnn nodes and matching CKB channels | Guaranteed spend capacity for every amount or fiat readiness |
| 3 | [Receipt](docs/screenshots/receipt.png) | A recorded `0.10 CKB` settlement, receiver `Paid`, payer `Success` | Production latency, stablecoin delivery or bank credit |
| 4 | [Claim](docs/screenshots/claim.png), [request](docs/screenshots/request.png), [pool](docs/screenshots/pool.png) | Real interfaces and explicit custody/non-atomicity warnings | Customer traction or a completed funded pool |
| 5 | [Tests](#tests-and-measurements), [criteria](#judging-criteria), [roadmap](#roadmap-and-launch-gates) | Engineering coverage and honest next gates | A security certification, regulatory approval or proven business |

## Deployment, contracts and real Fiber proof

### Deployed application links

| Link | What you can inspect | Environment |
|---|---|---|
| [Landed website](https://landed-fiber.vercel.app) | Public deployed application | Demo; no real payments |
| [Send](https://landed-fiber.vercel.app/send) | Sender quote and invoice interface | Demo |
| [Claim](https://landed-fiber.vercel.app/c) | Recipient claim interface | Demo; do not enter a real private claim capability |
| [Request](https://landed-fiber.vercel.app/request) | Recipient-led support request | Demo |
| [Family pool](https://landed-fiber.vercel.app/pool) | Shared-goal interface | Demo |
| [Node page](https://landed-fiber.vercel.app/node) | Hosted environment status | Not the local live-node screenshot |
| [Machine-readable hosted status](https://landed-fiber.vercel.app/api/fiber/node) | Verify the deployment's actual mode | Rechecked: `live: false`, `mode: "demo"` |

All six application pages above returned HTTP 200 when checked on **19 December 2026**. This confirms link availability, not live Fiber settlement or commercial delivery.

### Contract source and deployed Fiber scripts

**Landed does not deploy a separate custom smart contract.** It integrates the existing Fiber protocol through fnn JSON-RPC. Fiber channels use CKB lock scripts; an EVM-style Landed contract address would misrepresent this implementation.

| Reference | Link / identity | What it establishes |
|---|---|---|
| Fiber node implementation | [Official Fiber repository](https://github.com/nervosnetwork/fiber) | The upstream payment-channel implementation |
| Fiber contract source | [Official Fiber scripts repository](https://github.com/nervosnetwork/fiber-scripts) | The protocol's on-chain scripts, not a Landed-owned contract |
| Versioned testnet configuration | [fnn v0.10.1 testnet configuration](https://github.com/nervosnetwork/fiber/blob/v0.10.1/config/testnet/config.yml) | FundingLock / CommitmentLock identities and dependency configuration for the recorded node version |
| Published script deployment | [Official testnet migration manifest](https://github.com/nervosnetwork/fiber-scripts/blob/main/deployment/testnet/migrations/2025-02-28-111246.json) | Historical deployment transaction, output indices and script type IDs; not proof that every current code cell is unchanged |
| Landed channel funding | [CKB testnet funding transaction](https://testnet.explorer.nervos.org/transaction/0xef0658428f4481544c8b31095fa14bfdb1e2861e41c5e18a83f221c520585898) | Public on-chain channel funding, independently checked through CKB RPC |

The versioned configuration identifies these scripts, both with `hash_type: type`:

```text
FundingLock code_hash:
0x6c67887fe201ee0c7853f1682c0b77c0e6214044c156c7558269390a8afa6d7c

CommitmentLock code_hash:
0x740dee83f87c6f309824d8fd3fbdd3c8380ee6fc9acc90b1a748438afcdf81d8
```

**Independent on-chain verification:** on 19 December 2026, `get_transaction` through the [public CKB testnet RPC](https://testnet.ckbapp.dev/) returned `tx_status.status: "committed"` for the linked funding transaction. Output **0** has the FundingLock code hash above and no token type script. This verifies CKB channel funding, not stablecoin settlement or an individual off-chain payment. The explorer page was rate-limited with HTTP 429 during the check; the transaction result was verified through RPC, not inferred from that page.

### Actual live Fiber channel and settled payment

These are public identifiers from the **local two-node CKB testnet environment**, rechecked read-only on 19 December 2026. They are not credentials or a claim capability.

```text
Node version: fnn 0.10.1

Receiver public key:
0270b85fc7ec54033cef1b405073ecfdcfe4fa0e3b14fa5638e5f22b993a0434ff

Independent payer public key:
03dd343cf425f047604e2bcb81d1214cffa9a68363ba91d2927475f4b9fdbc249a

Shared channel ID:
0xc3e3f6a11e90a25852e6ec4c24ecc95d0456acdbeeece4f4d967789eff75855f

Funding transaction / output index:
0xef0658428f4481544c8b31095fa14bfdb1e2861e41c5e18a83f221c520585898 / 0

Recorded off-chain payment hash:
0x7c7a45487ca3237a6eaac99d7d4551d969b5134f7552d30ceeaff48b9c3d2837
```

- **Channel evidence:** both nodes report the same `ChannelReady` channel, matching CKB asset and available balance. [Recorded node screenshot](docs/screenshots/node.png).
- **Payment evidence:** receiver `get_invoice` still returns **`Paid`** and the independent payer's `get_payment` still returns **`Success`** for the recorded hash. [Recorded 0.10 CKB receipt](docs/screenshots/receipt.png).
- **How it works:** [Actual RPC methods](#how-fiber-is-actually-used), [system architecture](docs/assets/system-architecture.png), [payment sequence](docs/assets/payment-sequence.png) and [detailed architecture](docs/ARCHITECTURE.md).
- **How to reproduce:** [Live testnet setup](docs/FIBER-LIVE.md). The development machine's [local readiness endpoint](http://127.0.0.1:3131/api/fiber/node) is only accessible on that machine while the app is running; it is **not a publicly deployed live backend**. fnn RPC remains private.

**Do not confuse the identifiers:** the explorer link is for the on-chain **funding transaction**, not the channel ID or the off-chain payment hash. Fiber payments update channel state off-chain and do not each have a separate CKB explorer transaction. Receiver `Paid` is Fiber settlement to the operator receiver, not bank/UPI delivery.

## The broader problem

### Money crosses borders; family needs do not wait

Remittances are not just an annual market total. They support recurring household obligations: food, housing, education, medical care and unexpected expenses. A small payment can be disproportionately important to the person receiving it, while the sender must understand the rate, fees, delivery method and payment status.

The broader problem has three layers:

1. **Economic friction.** Small transfers can carry materially higher percentage costs. Families who send frequently may have less room to absorb those costs.
2. **Coordination friction.** A recipient’s need, a shared family goal and the sender’s payment may live in separate conversations and payment applications. Landed tests whether requests and shared goals can reduce that coordination effort; this is a product hypothesis, not a measured universal behavior.
3. **Trust and payment-state friction.** A created invoice, a submitted payment, a held payment, a released payment and a bank payout are different events. An understandable interface should not collapse them into “done.” Landed makes those differences inspectable on its implemented Fiber rail.

Landed is not claiming that existing providers fail to show rates or recipient amounts. Many already do. The opportunity is to combine **recipient-led coordination** with **conditional, verifiable payment states**, then establish whether that combination improves outcomes for real families.

### Evidence that the cost problem is real

[![RBI research: small transfers below $200 cost 4.6% on average versus 2.4% for $200–$500 transfers in the 2023–24 survey.](docs/assets/small-transfer-costs.png)](docs/assets/small-transfer-costs.png)

*Branded rendering of RBI’s sixth inward-remittance survey, not a Landed price comparison. [Full resolution](docs/assets/small-transfer-costs.png) · [Editable SVG](docs/assets/small-transfer-costs.svg) · [RBI article, Chart 7](https://rbi.org.in/scripts/BS_ViewBulletin.aspx?Id=23260) · [Original RBI chart](https://www.rbi.org.in/scripts/images/03AR19032025_7.jpg).*

| Source observation | Value | Scope / period | Meaning |
|---|---:|---|---|
| Weighted-average cost, below $200 | 4.6% | India inward remittances, RBI survey 2023–24 | Higher relative burden in the smallest bracket |
| Weighted-average cost, $200–$500 | 2.4% | Same survey and period | Valid within-survey comparison |
| Global cost of sending $200 | 6.36% | World Bank RPW, Q3 2025 | Global benchmark, **not** a UAE–India provider quote |
| SDG 10.c goal | Below 3% | UN goal for 2030 | Policy ambition, not Landed’s achieved total cost |

RBI reports that the below-$200 bracket had the highest transaction count as well as the highest weighted-average cost. Illustratively, `4.6% × $150 = $6.90`; that arithmetic is not a present-day provider quote. Similarly, `6.36% × $200 = $12.72` is a global benchmark calculation, not a “bank average” or a demonstrated saving from using Landed.

The RBI survey covered 30 authorized-dealer banks representing approximately 99% of remittance value, alongside two money-transfer operators and two fintech companies. Its findings provide stronger evidence than an invented testimonial or an isolated illustrative family story. [Source: RBI, published 19 March 2025](https://rbi.org.in/scripts/BS_ViewBulletin.aspx?Id=23260).

### What the evidence does not prove

- It does not establish that most cost is hidden FX margin.
- It does not establish that all providers are slow, opaque or cash-only.
- It does not establish that Fiber alone eliminates funding, FX, compliance, liquidity or payout costs.
- It does not prove that recipients prefer a claim step or that conditional holding improves retention.
- It does not prove that the prototype’s 0.75% accounting allocation is a sustainable, all-in remittance price.

Those distinctions matter: the market problem is evidenced; Landed’s commercial solution still needs customer and operational validation.

## Market research and opportunity

### Global context, not an inflated addressable market

[![World Bank 2024 estimates: $905 billion worldwide, $685 billion to low- and middle-income countries and $129 billion to India. These scopes overlap and are not additive.](docs/assets/global-market.png)](docs/assets/global-market.png)

*[Full resolution](docs/assets/global-market.png) · [Editable SVG](docs/assets/global-market.svg) · [World Bank source](https://blogs.worldbank.org/en/peoplemove/in-2024--remittance-flows-to-low--and-middle-income-countries-ar). These are historical 2024 estimates, not 2026 actuals or forecasts.*

| Scope | Officially recorded annual flows | Source period |
|---|---:|---|
| Worldwide | $905 billion | World Bank 2024 estimate |
| Low- and middle-income countries | $685 billion | World Bank 2024 estimate |
| India | $129 billion | World Bank 2024 estimate |

India is included within the LMIC total; LMIC flows are included within worldwide flows. Adding the three figures would double-count the market. Annual transfer value is also not software revenue, customer count or a measure of addressable low-value transactions.

### Why a UAE–India beachhead is reasonable

The broader ambition is international family support. The proposed first commercial research segment is UAE-based workers supporting family in India: a concentrated corridor with a documented flow of money and multiple existing delivery competitors.

RBI’s **2023–24** survey reports:

- India inward remittances of **$118.7 billion** for that period.
- UAE share of **19.2%**; US **27.7%**, UK **10.8%**, Saudi Arabia **6.7%**, Singapore **6.6%**.
- GCC countries together account for **38%**.
- India-origin international migrants numbered **18.5 million in 2024**, with roughly half in GCC countries.
- **73.5%** of remittances handled by the surveyed MTOs were digital. That is **not** 73.5% of all Indian transfers, families or migrants.

The World Bank’s $129 billion India estimate and RBI’s $118.7 billion survey-period figure use different periods and definitions. They are displayed separately, not treated as inconsistent observations of one identical period.

### TAM, serviceability and a realistic first cohort

| Layer | Calculation / definition | Interpretation |
|---|---|---|
| Broad market context | $905bn worldwide / $685bn LMIC, 2024 estimates | Size of the surrounding problem, not a serviceable market today |
| Historical corridor envelope | `$118.7bn × 19.2% ≈ $22.8bn` | Rough UAE-source envelope using RBI’s 2023–24 data; includes the survey’s covered remittance categories |
| Future eligible flow scenario | `1% × $22.8bn ≈ $228m` | **Assumption**, conditional on lawful coverage, eligible customers, assets and payout capacity; not a measured SAM |
| Initial pilot target | 100 active families, once permitted | Planning target; no claim that these families are recruited |
| Annualized pilot flow scenario | `100 × $200/month × 12 = $240,000` | Steady-state illustration, not traction or a forecast |
| Larger cohort scenario | `1,000 × $200/month × 12 = $2.4m` | Scale sensitivity, not committed demand |

The RBI source-country table covers family maintenance and savings and also relevant withdrawals from non-resident deposits. Its corridor envelope should not be relabeled as the exact low-value household segment Landed could serve.

A defensible SAM requires bottom-up evidence: licensed delivery geography, reachable employers/community channels, eligible transfer sizes, recipient payout coverage, funded channels, customer demand and affordability after **all** costs. No global-average cost percentage is multiplied by India’s total volume and presented as observed market loss.

### The gap worth validating

**Hypothesis:** families may value an integrated recipient request, shared goal, conditional payment and understandable receipt more than another generic “send money” interface.

The proposed advantage is not “we are first,” “we are cheapest” or “nobody shows the recipient amount.” It is a focused workflow built on a programmable payment rail. The defensibility, if earned, would come from reliability, liquidity, lawful distribution, support and user trust—not from an open-source interface alone.

## Product and user journeys

### What the prototype does

| Capability | User purpose | Implemented behavior | Boundary |
|---|---|---|---|
| Recipient-amount quote | Start with what the family needs | Server recomputes indicative amount, fee, rate and source freshness | No executed exchange trade or fiat guarantee |
| Fiber hold invoice | Make payment conditional on release | Persisted preimage/hash, `new_invoice`, externally payable QR | Invoice creation alone locks no funds |
| Sender payment / external payer | Fund the invoice | Separate Fiber payer; restricted operator test payer where authorized | Browser has no unrestricted operator spending key |
| Recipient claim | Authorize release from a simple interface | Private capability checked before `settle_invoice` | Settlement is to the operator receiver, not a recipient wallet or bank |
| Requests | Express an amount and purpose | Shareable request / QR workflow | No implemented WhatsApp business integration |
| Family pools | Coordinate contributions to a common goal | Distinct invoices, target checks, aggregate claim | Application-coordinated and **non-atomic** |
| Keysend | Send without an invoice | Real `send_payment` with `keysend: true` to the operator receiver | Separate from recipient-capability hold flow |
| History / receipts | Understand what happened | Durable statuses, timestamps and sanitized evidence | Not legal proof of bank delivery |
| Rate alerts | Monitor a target | Persistent alerts, owner polling, protected check job, optional HTTPS webhook | Cron scheduling must be separately provisioned |
| Node status | Explain operational readiness | Receiver/payer information, asset matching, persistence checks | Overall readiness is not full commercial readiness |

### Sender journey

1. Choose a supported recipient currency and enter either the sender amount or desired recipient amount.
2. Review the indicative quote, fee allocation, market source and expiry. Exact-target calculations round upward so arithmetic rounding does not silently underfund the modeled target.
3. Create an invoice from the owned, unexpired quote. The backend, not client-supplied financial fields, determines settlement units.
4. Pay the invoice with a separate Fiber payer or use the explicitly authorized local operator test-payer path.
5. Share the **private claim capability** with the intended recipient; keep it out of public screenshots, logs and source control.
6. Observe pending/held/settled status and retain the sanitized receipt.

### Recipient journey

1. Open the claim interface on a phone; English, Hindi and Bahasa Indonesia options are available.
2. Enter or follow the privately shared claim capability.
3. Preview the transfer and read the custody/testnet warning.
4. Authorize claim. The server releases the held invoice only when the payment is eligible.
5. See the settled state after receiver-node confirmation.

The recipient does not need to operate a personal Fiber node or manage a personal Fiber wallet for this prototype interface. They still rely on the operator’s infrastructure, custody and claim-secret protection. “Walletless” must not be read as “non-custodial.”

### Family scenario: an illustration, not traction

A family member working abroad receives a request for school expenses. They review an indicative recipient target, fund a Fiber hold invoice and privately share the claim capability. The recipient authorizes release; the application records the payment’s real state.

The [existing Dubai–Lucknow family visual](docs/screenshots/family-scenario.jpg) illustrates that workflow. It is an AI-generated scenario illustration, not a photograph of customers, a testimonial, a completed ₹5,000 bank transfer or evidence that one city pair defines the market.

### Onboarding and accessibility

The product reduces visible protocol vocabulary in the family-facing flow while retaining invoice and node evidence for users who want it. Amount-first forms, QR sharing, language choices, status explanations and desktop/mobile browser coverage support the intended onboarding path.

Remaining validation includes screen-reader review, keyboard and contrast auditing across every screen, low-end Android performance, weak-network behavior, claim-link handling in messaging applications, recipient comprehension and assistance when a payer is uncertain. Internal browser tests do not substitute for these studies.

## Competition and differentiation

| Alternative | Existing strength, supported by its own product page | Landed’s proposed focus | Honest disadvantage / unknown |
|---|---|---|---|
| [Wise, US→India page](https://wise.com/us/send-money/send-money-to-india) | Recipient amount, upfront fees, mid-market-rate explanation, tracking; recipient can receive through supported bank/UPI paths without a Wise account | Recipient coordination and conditional Fiber-state visibility | This source does not establish Wise UAE outbound availability; Landed has no fiat payout |
| [Remitly, UAE→India](https://www.remitly.com/ae/en/money-transfer/send-money-to-india) | Established corridor, bank deposit, cash pickup, UPI and tracking | Requests, shared goals and claim-authorized holding | Remitly already provides real delivery methods and established operations |
| [LuLu Money](https://www.lulumoney.com/) | Digital international transfers, rate visibility and tracking | Family workflow built around a programmable testnet rail | Landed lacks comparable regulated distribution and payout reach |
| Direct crypto / payment-channel tools | Programmable value transfer for technically capable users | A family-facing interface above the rail | Custody, liquidity and lawful fiat delivery remain unresolved by UI alone |

Product-page claims are not independent service-quality measurements. Fees and promotions change, so no cherry-picked promotional quote is used to assert permanent savings. Landed’s 0.75% accounting allocation is not directly comparable with a competitor’s delivered all-in price.

## Architecture

### System view and trust boundaries

[![Landed system architecture: sender and recipient browsers connect to the Next.js API; CoinGecko supplies market references; encrypted state is persisted in SQLite/libSQL; private RPC connects independent payer and operator receiver nodes over Fiber on CKB testnet. Fiat delivery is outside the implemented boundary.](docs/assets/system-architecture.png)](docs/assets/system-architecture.png)

*[Full resolution](docs/assets/system-architecture.png) · [Editable SVG](docs/assets/system-architecture.svg) · [Detailed architecture](docs/ARCHITECTURE.md).*

| Layer | Responsibility | Trust / operational boundary |
|---|---|---|
| Browser | Forms, QR, language selection, claim preview, history and status | Untrusted input; never determines final financial fields or receives a general operator payer key |
| Next.js API | Quote creation, ownership, capability validation, state transitions, reconciliation and receipts | Trusted application operator; validates JSON and same-origin mutations |
| Market-data adapters | Indicative rates, venues, source time, depth and withdrawal-fee information | External reference data; not an exchange execution account |
| SQLite / libSQL | Durable quotes, invoices, pools, keysend records, alerts and budgets | Back up with the encryption key; use remote libSQL for Vercel |
| Fiber RPC adapter | JSON-RPC over server-side HTTP; receiver and payer URLs are distinct | Private authenticated access; 10-second transport timeout; no browser RPC exposure |
| Receiver fnn | Creates hold invoice, reports state and settles with preimage | Operator-controlled custody endpoint |
| Payer fnn / external wallet | Funds invoice and supplies payer-side evidence where accessible | Separate payer; arbitrary external wallet state is not globally visible |
| CKB / Fiber channel | On-chain channel foundation and off-chain conditional value transfer | Requires matching funded, enabled `ChannelReady` asset capacity |
| Future fiat services | Funding, executed FX and regulated local delivery | **Not connected or implemented** in the current payment system |

### Payment sequence

[![Eight-step payment flow: reserve quote, persist secrets and issue invoice, fund from separate payer, observe Received, validate recipient claim, request release, observe Paid and inspect a sanitized receipt.](docs/assets/payment-sequence.png)](docs/assets/payment-sequence.png)

*[Full resolution](docs/assets/payment-sequence.png) · [Editable SVG](docs/assets/payment-sequence.svg).*

1. **Quote:** `lockQuote` stores an owned, indicative 15-minute reservation. The server loads market data and recomputes the amount.
2. **Preimage and durable record:** generate 32 random bytes, derive the CKB-personalized BLAKE2b-256 payment hash, encrypt the preimage and recoverable claim capability, and persist before requesting an invoice.
3. **Invoice:** `new_invoice` uses the payment hash, hexadecimal asset amount, `Fibt` testnet discriminator and a 60-minute unpaid expiry.
4. **Funding:** an independent payer uses `send_payment`. The restricted operator path checks authorization, matching payer-channel capacity and persistent budgets before sending.
5. **Hold detection:** receiver `get_invoice` reports `Received`; Landed’s internal status becomes `paid`, meaning **held**, not yet settled.
6. **Claim:** validate the private capability in constant time and check payment eligibility. A pool contribution cannot be individually claimed through the regular claim path.
7. **Release:** reserve `settling`, then call `settle_invoice` with hash and preimage. Retry is bounded; uncertain outcomes remain reconcilable.
8. **Evidence:** receiver `Paid` confirms `settled`. Configured payer `get_payment` is separately queried; local proof includes payer `Success`.
9. **Receipt:** persist a sanitized view without owner identifiers, preimages, encrypted secrets or recoverable claim capabilities in public receipt responses.

### State machine and three clocks

[![Payment states and separate clocks: a 15-minute indicative quote, 60-minute unpaid invoice and node-observed held TLC deadline. Refunded needs receiver and payer evidence, not a timer alone.](docs/assets/payment-states.png)](docs/assets/payment-states.png)

*[Full resolution](docs/assets/payment-states.png) · [Editable SVG](docs/assets/payment-states.svg). The graphic summarizes principal paths; the complete state definitions are below.*

| Internal status | Meaning / transition evidence |
|---|---|
| `created` | Invoice record exists; no held-payment proof |
| `submitting` | Payer send reserved or uncertain; do not blindly retry |
| `paid` | Receiver reports `Received`; payment is held |
| `settling` | Release reserved/requested; not yet confirmed |
| `settled` | Receiver reports `Paid` |
| `cancelling` | Unpaid cancellation reserved/requested |
| `cancelled` | Unpaid cancellation confirmed |
| `expired` | Unpaid invoice window has elapsed; not a paid refund |
| `refund_pending` | A held payment’s observed deadline has passed or refund outcome remains unconfirmed |
| `refunded` | Receiver cancellation/expiry **and** configured payer failure observed |
| `failed` | Invoice creation failed; live failures do not become simulated success |

**Clock 1 — quote reservation:** 15 minutes to use the quote for invoice creation. It is not an executed FX hedge. A held payment does not become refundable merely because this quote expires.

**Clock 2 — unpaid invoice expiry:** 60 minutes for an unpaid invoice. Cancelling or expiring an unpaid invoice does not mean paid funds have been returned.

**Clock 3 — held TLC deadline:** read from node-observed pending TLC evidence for the matching hash. Unknown deadline means unknown refund timing. An expired deadline is not itself refund confirmation, and a recipient claim near timeout can race with node state.

### Persistence, idempotency and recovery

- Records use parameterized SQL and a revision field. Updates compare the expected revision and retry boundedly rather than silently overwriting concurrent state.
- Quotes are reserved before invoice creation; an existing invoice is reused for an idempotent repeat with the same context.
- Preimages and recoverable capabilities are AES-256-GCM encrypted at rest. The claim lookup uses a separate hash, not the plaintext capability.
- A stable encryption key allows restart recovery. Losing the key while retaining the database can make held invoices unrecoverable; back them up together.
- Payer budgets are persisted. An ambiguous RPC outcome does not automatically release a reservation and invite duplicate spending.
- Reconciliation queries node evidence and leaves prior state intact on transient RPC failure. The protected batch checks up to 500 oldest-checked nonterminal invoices and records the attempt before RPC.
- Owner history is bounded to 500 records; pool contribution checks query pool invoices directly instead of relying on a truncated history list.
- Keysend uncertainty is not automatically resent. Pool settlement can partially complete and must reconcile/retry remaining contributions safely.

## How Fiber is actually used

### Real RPC integration, not a decorative blockchain label

The backend uses [its own typed JSON-RPC adapter](lib/fiber/client.ts), not a claimed SDK wrapper. Calls are server-side HTTP requests with `params: [args]`, request IDs, transport/error checks, optional bearer authentication and `cache: "no-store"`.

| RPC | Actual purpose / important inputs | Confirmation rule |
|---|---|---|
| `node_info` | Inspect node identity and version | Connectivity alone is not asset capacity |
| `list_channels` | Check enabled `ChannelReady` channels, balances and exact asset script | Receiver needs matching inbound capacity; operator payer needs matching outbound capacity |
| `new_invoice` | Hex `amount`, `currency: "Fibt"`, description, `expiry: "0xe10"`, `payment_hash`; optional `udt_type_script` | Creates an invoice, not a payment |
| `send_payment` | `{ invoice }` from the separate payer | Accepted request is not settlement evidence |
| `get_invoice` | `payment_hash` on the receiver | `Received` is held; `Paid` confirms settlement |
| `settle_invoice` | `payment_hash`, `payment_preimage` | Subsequent receiver observation confirms outcome |
| `cancel_invoice` | `payment_hash` for an eligible unpaid invoice | Receiver evidence must confirm cancellation |
| `get_payment` | `payment_hash` on configured payer | Independent payer-side result; unavailable for arbitrary external wallets |
| `send_payment` with keysend | `target_pubkey`, hex `amount`, `keysend: true`; optional asset script | Reconcile payer outcome; do not conflate with hold-invoice claim |

Official upstream references: [Fiber repository](https://github.com/nervosnetwork/fiber), [RPC documentation](https://github.com/nervosnetwork/fiber/blob/develop/crates/fiber-lib/src/rpc/README.md), [invoice specification](https://github.com/nervosnetwork/fiber/blob/develop/docs/specs/payment-invoice.md). Upstream `develop` can evolve; the recorded integration uses fnn **0.10.1**.

### Asset and amount semantics

- **`Fibt` denotes testnet**, not a stablecoin or fiat asset.
- CKB has **eight decimals**; `100,000,000 shannons = 1 CKB`.
- The prototype maps **1 USD-equivalent to 1 CKB** for test amounts. It does not purchase CKB at that rate or execute the displayed fiat conversion.
- Non-CKB/xUDT configuration requires valid actual decimals, an exact `code_hash` / `hash_type` / `args` type script, and matching funded channels on the applicable side.
- A token whitelist or RUSD reference is not proof of a funded stablecoin channel or a successfully settled stablecoin payment.
- The entire invoice settles to the operator receiver. The displayed net/fee split is accounting; it is not two independently routed protocol transfers.

### Pools, keysend and alerts

**Pools:** each contributor receives a distinct invoice. Contributions must use the pool’s fiat currency; a maximum of 20 contributions is enforced. Aggregate claim checks the target and blocks unresolved unpaid, submitting, cancelling or refund-pending contributions. Eligible invoices are settled sequentially. This is not protocol-atomic: one contribution can settle before another fails. The product must reconcile partial completion rather than promise “all or nothing.”

**Keysend:** invoice-free payments use the operator receiver’s public key and the selected asset. They demonstrate a second real Fiber payment primitive, not a bank payout or a recipient-wallet delivery feature.

**Alerts:** owner-scoped records can be polled in-app. Protected scheduled checks and optional HTTPS webhooks support delivery; webhooks are at-least-once and consumers should deduplicate by alert ID. Setting `CRON_SECRET` alone does not create a scheduler, and no WhatsApp API integration is claimed.

## Judging criteria

The following headings preserve the **nine exact criteria** from the hackathon announcement. Each separates implementation, proof, limitations and the next useful validation.

### 1. Functional completeness

**Implemented:** server-owned quotes; hold invoice creation; QR/external payment; restricted local payer; claim preview/release; durable status/history/receipt; unpaid cancellation; requests; pools; keysend; rate alerts; node readiness and protected reconciliation.

**Proof:** [receipt](docs/screenshots/receipt.png), [node screen](docs/screenshots/node.png), [unit tests](test/unit), [browser tests](test/e2e), [successful CI](https://github.com/LSUDOKO/landed-fiber/actions/runs/50359696884) and [reproduction guide](docs/FIBER-LIVE.md).

**Boundary:** public hosting is demo; bank delivery, executed FX, funded RUSD settlement and a licensed commercial flow are not implemented. Pool screenshots prove UI, not a fully settled family pool.

**Next validation:** deploy privately connected funded testnet nodes with remote persistence, then run complete request/pool/recovery journeys and record their evidence on that environment.

### 2. User flow and experience

**Implemented:** amount-first sender flow, recipient-target quoting, shareable invoice/request QR, private claim preview, language choices and understandable status/receipt screens.

**Proof:** [send](docs/screenshots/send.png), [claim](docs/screenshots/claim.png), [request](docs/screenshots/request.png), [receipt](docs/screenshots/receipt.png), desktop/mobile browser coverage.

**Boundary:** internal golden-path tests do not measure task success for migrants or recipients. Claim-link handling, anxiety during holds and weak-network recovery need external study.

**Next validation:** observe both roles completing one end-to-end task without prompting; measure completion, time, help needed and understanding of “held” versus “settled.”

### 3. Relevance to Fiber Network and CKB

**Implemented:** real fnn JSON-RPC, funded CKB channel checks, personalized payment hashes, hold invoice creation, independent payer funding, recipient-authorized preimage release, node reconciliation and invoice-free keysend.

**Proof:** [RPC adapter](lib/fiber/client.ts), [service state transitions](lib/fiber/service.ts), [asset checks](lib/fiber/assets.ts), [local node](docs/screenshots/node.png), [receiver Paid / payer Success receipt](docs/screenshots/receipt.png).

**Boundary:** CKB testnet is verified; token whitelist entries are not stablecoin payment evidence. Fiber does not itself supply lawful fiat delivery.

**Next validation:** fund an exact matching stablecoin/xUDT channel, verify decimals and script identity on both nodes, and record real invoice and keysend outcomes in that asset before claiming support.

### 4. Technical soundness

**Implemented:** durable preimage-before-invoice ordering, server-owned financial calculations, upward rounding, compare-and-swap updates, signed owner sessions, encrypted secrets, persistent budgets, idempotency and conservative uncertain-state handling.

**Proof:** [architecture invariants](docs/ARCHITECTURE.md), [database](lib/database.ts), [security primitives](lib/security.ts), [transfer arithmetic](lib/domain/transfer.ts), [tests](test/unit), CI type/lint/test/build checks.

**Boundary:** one recorded local channel is not multi-hop, high-load, liquidity-stress or disaster-recovery proof. No independent security certification is claimed.

**Next validation:** concurrent and intermittent-RPC fault injection, restored-backup settlement, partial-pool recovery, multi-hop capacity testing and an independent security review.

### 5. User friendliness

**Implemented:** familiar money/request vocabulary, recipient-amount entry, QR sharing, English/Hindi/Bahasa claim options and visible testnet/custody explanations. Protocol detail remains inspectable rather than mandatory for every recipient.

**Proof:** [claim interface](docs/screenshots/claim.png), [request interface](docs/screenshots/request.png), [send interface](docs/screenshots/send.png).

**Boundary:** walletless recipient UI still depends on operator custody; screenshots do not prove full accessibility or low-end-device usability.

**Next validation:** assisted-recipient trials, keyboard/screen-reader checks, low-end Android and messaging-link tests, with observed misunderstanding recorded rather than hidden.

### 6. Market viability

**Implemented research:** sourced global remittance context, RBI small-transfer cost evidence, a documented proposed corridor, fair competitor comparison, explicitly assumed cohort math and a cost-aware business hypothesis.

**Proof:** [problem chart](docs/assets/small-transfer-costs.png), [RBI](https://rbi.org.in/scripts/BS_ViewBulletin.aspx?Id=23260), [World Bank](https://blogs.worldbank.org/en/peoplemove/in-2024--remittance-flows-to-low--and-middle-income-countries-ar), [business plan](docs/BUSINESS.md).

**Boundary:** no paying-user traction, validated willingness to pay, signed distribution/payout partners or measured positive unit economics. The global market is not Landed’s current SAM.

**Next validation:** corridor-specific all-in cost quotes, permitted customer research, recipient workflow trials and partner feasibility before a money-moving commercial pilot.

### 7. Documentation quality

**Implemented:** a branded evidence-indexed README, locally rendered diagrams with editable sources, research periods/denominators, technical setup, API map, exact criteria coverage, risk register and gated roadmap.

**Proof:** this README; [ARCHITECTURE.md](docs/ARCHITECTURE.md), [BUSINESS.md](docs/BUSINESS.md), [FIBER-LIVE.md](docs/FIBER-LIVE.md), [VIDEO.md](docs/VIDEO.md), source links below.

**Boundary:** documentation identifies missing production capabilities instead of treating roadmap promises as shipped features. The new longer video remains local until explicitly published.

**Next validation:** an independent fresh-checkout reproduction with authorized testnet nodes and a judged demonstration on the intended deployed environment.

### 8. Practical usefulness

**Implemented:** recipient requests, shared family goals, amount-oriented quoting and a verifiable held/released payment record address household coordination tasks rather than speculative token trading.

**Proof:** actual [request](docs/screenshots/request.png) and [pool](docs/screenshots/pool.png) interfaces, [claim](docs/screenshots/claim.png) and [settled receipt](docs/screenshots/receipt.png); broader cost evidence from RBI.

**Boundary:** the testnet does not pay school fees or deliver cash. The extra claim step may help trust or may add friction; only user research can resolve that tradeoff.

**Next validation:** compare task completion and status comprehension with participants’ existing workflow; include failures and negative feedback in the results.

### 9. Potential for further development

**Implemented foundation:** isolated RPC adapter, asset-aware channel checks, persistent financial state, owner-scoped APIs, recoverable holds, requests/pools, alerts and automated checks.

**Proof:** [source architecture](docs/ARCHITECTURE.md), [live configuration](docs/FIBER-LIVE.md), [roadmap gates](#roadmap-and-launch-gates).

**Boundary:** additional currencies in the quote UI are not new commercially enabled corridors. Regulatory approval, liquidity, payout coverage and operations are substantial work, not configuration-only changes.

**Next validation:** hosted testnet reliability first; verified funded token settlement second; lawful payout sandbox and consented users third; corridor expansion only after evidence supports it.

## Evidence

### Evidence levels

| Level | Available evidence | Appropriate claim |
|---|---|---|
| Public hosting | Vercel UI and explicit demo node response | A public demo can be explored |
| Automated implementation checks | Unit/browser suites, type/lint/build and public CI | Covered code paths pass their recorded checks |
| Local real testnet | Two fnn nodes, funded CKB channel, recorded receiver/payer result | Actual local CKB testnet settlement works |
| External product validation | Not supplied | No claim of PMF, customer adoption or reduced household friction |
| Commercial / regulatory | Not supplied | No claim of licensed remittance, delivered fiat or sustainable collected revenue |

### Actual application screenshots

<table>
  <tr>
    <td width="50%"><a href="docs/screenshots/home.png"><img src="docs/screenshots/home.png" alt="Actual Landed brand homepage, not a payment settlement result." width="100%"></a><br><strong>Home</strong> — authentic brand and navigation.</td>
    <td width="50%"><a href="docs/screenshots/send.png"><img src="docs/screenshots/send.png" alt="Actual sender amount-entry interface with indicative-quote and CKB test-mapping warnings." width="100%"></a><br><strong>Send</strong> — indicative amount-entry flow.</td>
  </tr>
  <tr>
    <td><a href="docs/screenshots/claim.png"><img src="docs/screenshots/claim.png" alt="Claim-code entry with language options and operator-custody warning; not a completed claim." width="100%"></a><br><strong>Claim</strong> — private capability entry and language options.</td>
    <td><a href="docs/screenshots/request.png"><img src="docs/screenshots/request.png" alt="Actual request amount, purpose and sharing QR interface captured locally." width="100%"></a><br><strong>Request</strong> — amount, purpose and QR sharing.</td>
  </tr>
  <tr>
    <td><a href="docs/screenshots/pool.png"><img src="docs/screenshots/pool.png" alt="School-fee pool creation interface with a non-atomic settlement warning; not a completed funded pool." width="100%"></a><br><strong>Pool</strong> — shared-goal creation, not funded-pool evidence.</td>
    <td><a href="docs/screenshots/node.png"><img src="docs/screenshots/node.png" alt="Local fnn receiver and payer readiness screen with matching CKB channels." width="100%"></a><br><strong>Node</strong> — local environment, not Vercel live proof.</td>
  </tr>
</table>

[![Actual local testnet receipt: 0.10 CKB settled, receiver Paid and separate payer Success. This is not bank payout evidence.](docs/screenshots/receipt.png)](docs/screenshots/receipt.png)

**Recorded payment hash:**

```text
7c7a45487ca3237a6eaac99d7d4551d969b5134f7552d30ceeaff48b9c3d2837
```

The receipt records `0.10 CKB`, receiver `Paid`, payer `Success`, approximately **0.79 seconds from held/paid to settled**, and observed routing fee `0x0` for that local payment. This is one local observation—not an end-to-end sender-to-bank latency benchmark, production SLA or proof that all routes have zero fees. A payment hash identifies the receipt but is not itself an on-chain transaction/explorer proof for an off-chain payment.

### Public proof links for submission fields

The public links below point to existing screenshots on the repository’s `main` branch. The rendered architecture and research graphics accompany this README.

- [Home](https://github.com/LSUDOKO/landed-fiber/blob/main/docs/screenshots/home.png)
- [Send](https://github.com/LSUDOKO/landed-fiber/blob/main/docs/screenshots/send.png)
- [Claim](https://github.com/LSUDOKO/landed-fiber/blob/main/docs/screenshots/claim.png)
- [Request](https://github.com/LSUDOKO/landed-fiber/blob/main/docs/screenshots/request.png)
- [Pool](https://github.com/LSUDOKO/landed-fiber/blob/main/docs/screenshots/pool.png)
- [Node](https://github.com/LSUDOKO/landed-fiber/blob/main/docs/screenshots/node.png)
- [Settled receipt](https://github.com/LSUDOKO/landed-fiber/blob/main/docs/screenshots/receipt.png)
- [Successful CI](https://github.com/LSUDOKO/landed-fiber/actions/runs/50359696884)
- [New 3:12 branded demo video (YouTube)](https://youtu.be/rzCokLEp5wM) — founder face/voice segments over the live fnn flow; [older 82s silent demo](https://github.com/LSUDOKO/landed-fiber/blob/main/demo-video.mp4) retained in repo.

### Tests and measurements

Recorded implementation verification on **18 December 2026**:

| Check | Recorded outcome | Interpretation |
|---|---|---|
| Unit tests | 84 passing across 16 files | Arithmetic, ownership, state, persistence and related covered paths |
| Browser tests | 12 passing | Desktop/mobile implemented-flow regression coverage |
| Type checking / lint / production build | Passed | Code/build checks, not customer validation |
| Live hold settlement | Passed on local CKB testnet | Invoice → held → claim → receiver Paid |
| Separate external payer detection | Passed locally | Funding observed independently of the application payer action |
| Mobile claim | Passed locally | Actual browser claim workflow |
| Keysend | Passed locally | Invoice-free Fiber payment to operator receiver |
| Unpaid cancellation | Passed locally | Unpaid cancellation; not a paid-refund claim |
| Restart recovery | Passed locally | Paid hold recovered with persisted database and stable key |
| Public GitHub CI | [Success at `ec4bbcb`](https://github.com/LSUDOKO/landed-fiber/actions/runs/50359696884) | Public check and browser-test jobs succeeded |

Some tests use explicit fixtures; those are not production market-data proof. No load-testing claim, independent penetration-test result, external user cohort or “all edge cases solved” claim is made.

## Business model and go-to-market

### Product-market-fit hypothesis

A prospective customer is a sender abroad who repeatedly supports family; the beneficiary is a recipient who needs a simple amount/request/status interface. Employers, migrant associations, community organizations and licensed remittance/payout operators are possible distribution or operating partners—not claimed partners.

The hypothesis is that recipient-led requests and understandable conditional payment states produce repeat usefulness. Success should be measured by completed tasks, comprehension, repeat use and support burden, not by invoice count alone.

### Revenue and unit economics

The prototype uses a **75-basis-point / 0.75% allocation** in its quote arithmetic:

```text
fee_cents = ceil(gross_cents × 75 / 10,000)
modeled_net = gross - fee
```

That is not a separate collected revenue stream or proof of a viable all-in fee. The full invoice goes to the operator receiver; no independent fee leg is routed to another node.

| Hypothetical scenario | Arithmetic | Honest interpretation |
|---|---|---|
| 100 active families, $200 monthly | $240,000 annualized transfer flow | Planning illustration, not observed volume |
| Hypothetical collected 0.75% fee | `$240,000 × 0.0075 = $1,800/year` | Gross revenue before every operating cost, **if** the fee is collected lawfully |
| 1,000-family equivalent | $2.4m flow / $18,000 gross at 0.75% | Sensitivity illustration, not a forecast |

This small-cohort arithmetic shows why “a large market” is not enough. Funding/FX/payout costs, liquidity capital, rebalancing, node/storage infrastructure, compliance, fraud, customer support and partner economics can consume or exceed the fee.

Possible future models include a transparent transfer charge through a lawful operating arrangement or a coordination/infrastructure service sold to a licensed partner. Neither pricing model is validated. Recipients should not discover surprise claim fees after the sender pays.

### Validation plan

| Experiment | Who / scope | Measure | Stop or revise when |
|---|---|---|---|
| Discovery | Consented senders and recipients in the proposed corridor | Frequency, existing method, real pain and cost receipts | Problems are infrequent or adequately solved already |
| Prototype task study | Both roles; no unauthorized real-money transfer | Completion, time, confusion and claim-secret handling | Holding/claiming adds more friction than it removes |
| Cost / operations study | Actual lawful funding and payout quotes | All-in cost, liquidity need, failure handling and margin | Sustainable delivered economics cannot be achieved |
| Permitted pilot | Small recruited cohort after legal/operational gates | Repeat use, delivery, support, refund outcomes | Delivery reliability or customer protection falls short |

No invented interview quotes, signup counts, letters of intent, waitlist, retention or partnerships are included. The author’s earlier family-trial initiative has no documented outcome used as traction here.

### Go-to-market sequence

1. Research sender/recipient needs and compare the workflow against current alternatives.
2. Demonstrate the testnet prototype with explicit consent and no promises of fiat delivery.
3. Establish a lawful operator/partner arrangement and a payout sandbox; verify all-in costs.
4. Recruit a small permitted cohort through one concentrated channel, with human support and clear eligibility.
5. Publish observed outcomes, including failed transfers and negative feedback, before expansion.

The first distribution test should be small enough to support properly. Buying broad advertising before solving custody, payout and economics would create risk rather than defensibility. More detail: [BUSINESS.md](docs/BUSINESS.md).

## Security, custody and regulation

### Implemented controls

| Risk | Current control | Remaining exposure |
|---|---|---|
| Client amount tampering | Server-owned quotes and recomputation | External market-reference quality and future FX execution risk |
| Unauthorized mutation / cross-owner access | Signed HttpOnly/SameSite sender cookie, ownership checks, same-origin/JSON rules and `x-landed-write: 1` | Device/session compromise and production operational hardening |
| Claim-secret exposure | High-entropy private capability, hashed validation, constant-time comparison, encrypted recovery value | Anyone possessing a valid capability may authorize claim; sharing must remain private |
| Preimage / storage disclosure | AES-256-GCM encryption, sanitized public records | Operator/runtime compromise; DB and key need secure access and joint backup |
| Duplicate / excessive payer sends | Authorization, per-send and persistent daily budgets, reserved states | Uncertain outcomes require reconciliation; shared operator liquidity remains a risk |
| Concurrent state overwrite | Parameterized SQL and revision compare-and-swap | Multi-service operations still need stress/failure testing |
| Node / webhook exposure | Server-only RPC, optional bearer auth; configured HTTPS webhook | Private network setup, token management and webhook consumer deduplication are operator duties |
| False settlement/refund display | Receiver/payer reconciliation; no timer-only paid refund | Unknown external-wallet payer evidence and timeout races |

The implementation is **not independently security-certified**. Automated tests and these controls are not a substitute for a security audit.

### Custody and consumer protection

The operator controls the receiver node and application-held preimages. The recipient’s capability authorizes release **to that operator receiver**. That architecture must be disclosed clearly; it is not end-user non-custodial delivery.

Before production, customers need a lawful service agreement, clear exchange and fee disclosures, support/escalation, error recovery, payout confirmation, safeguarding/custody arrangements and an honest refund policy. “Receiver Paid” must never be presented as “your bank was credited.”

### Regulatory prerequisites

- **India:** cross-border remittance and payout arrangements require specialist review under applicable FEMA, payment-system, AML and authorized-bank/agent frameworks. [RBI’s RDA/MTSS FAQ](https://www.rbi.org.in/commonman/english/scripts/FAQs.aspx?Id=1692) describes authorized arrangements; it is dated 2017 and is not a blanket crypto authorization or a current-limit checklist.
- **VDA activity:** where activities fall within notified virtual-digital-asset service-provider obligations, FIU registration and applicable AML/CFT controls must be assessed. [FIU’s January 2026 guidance](https://fiuindia.gov.in/pdfs/downloads/VDA08012026.pdf) does not itself grant permission for cross-border FX or bank payout.
- **UAE:** [CBUAE licensing](https://centralbank.ae/en/licensing/) identifies regulated remittance/payment activities and payment-token issuance, conversion, custody and transfer categories. Whether Landed’s proposed role needs authorization must be determined for the actual operating model.
- **Data:** minimize recipient data, protect claim secrets and logs, define retention and deletion, and review cross-border personal-data obligations.

No license, legal opinion, KYC/AML integration, sanctions-screening system, licensed payout partnership or regulatory sandbox acceptance is claimed. This section identifies launch gates; it is not legal advice.

### Principal risk register

1. **Liquidity:** insufficient matching channel capacity can stop payment creation or operator funding.
2. **Custody/key loss:** a lost or compromised encryption key can threaten recoverability and privacy.
3. **Asset mismatch:** wrong script/decimals can invalidate the intended stablecoin channel or amount.
4. **Uncertain payment:** a failed transport response can occur after a real send; blind retries risk duplicates.
5. **Partial pool settlement:** application-level sequencing is not atomic.
6. **Timeout ambiguity:** unknown held-TLC deadline or external payer evidence prevents confident refund timing.
7. **Commercial delivery:** Fiber settlement is not fiat conversion or bank delivery.
8. **Adoption/economics:** existing providers may solve the need better or more cheaply after all costs.

## Roadmap and launch gates

| Stage | Required work | Evidence needed to advance |
|---|---|---|
| 1. Hosted testnet reliability | Remote libSQL, stable key, private node connectivity, provisioned scheduler, monitoring and backup recovery | Live hosted readiness plus reproducible invoice/claim/restart/partial-pool outcomes |
| 2. Verified token settlement | Fund exact matching asset channels, confirm decimals/scripts, test invoice and keysend | Real token receiver/payer evidence, not a whitelist screenshot |
| 3. Lawful delivery feasibility | Legal role, licensed arrangement, funding/FX/payout sandbox, cost and refund design | Written operating feasibility and sandbox delivery evidence |
| 4. Consented product validation | Sender/recipient research, low-end-device tests, task comparison and support | Observed completion/comprehension, negative feedback and repeat-use evidence |
| 5. Small permitted pilot | Recruited cohort, eligibility, support, safeguarding and failure handling | Reliable delivered outcomes and viable all-in unit economics |
| 6. Expansion | More corridors, recurring requests, distribution and liquidity operations | Each new corridor satisfies its own legal, asset, payout and reliability gates |

These are development stages, not promised dates. The earlier-prototype eligibility/reuse question remains for the author to resolve with the organizers; technical completeness does not settle that submission question.

## Run and verify locally

### Prerequisites

- A supported Node.js runtime; the recorded verification used Node `22.22.2`.
- pnpm `11.11.0` as pinned in `package.json`.
- For live settlement: your own authorized fnn `0.10.1` testnet receiver and independent payer, with enabled funded matching CKB channels.
- Read [FIBER-LIVE.md](docs/FIBER-LIVE.md) before moving testnet funds.

### Demo mode: safe UI exploration

```bash
pnpm install
pnpm setup:local
FIBER_MODE=demo pnpm dev
```

`setup:local` preserves existing environment files and an existing encryption key. Demo mode simulates settlement; it must not be used as real Fiber proof.

### Live local testnet

Configure `.env.local` using the safe template [.env.example](.env.example):

```dotenv
FIBER_MODE=live
FIBER_RPC_URL=http://127.0.0.1:8227
FIBER_PAYER_RPC_URL=http://127.0.0.1:8237
FIBER_ASSET=CKB
LIBSQL_URL=file:.data/landed.db
```

Keep the generated local key stable, or configure a securely generated `LANDED_SECRET` containing exactly 64 hexadecimal characters. Do not commit real environment files, `.data`, node keys, payer access keys or claim capabilities.

```bash
pnpm dev
```

Inspect `/api/fiber/node` on the running server. Check receiver/payer asset readiness and actual amount capacity, not just `ready`. Then, only against your authorized local **testnet**:

```bash
BASE_URL=http://localhost:3000 SMOKE_USD=0.10 pnpm fiber:smoke
```

This command moves `0.10 CKB` under the explicit test mapping. Do not run it on an unauthorized or mainnet payer. An external payer can instead pay the generated invoice directly; its own wallet may be the only available payer/refund evidence.

### Verification commands

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
pnpm build
```

Run these for new code changes; the outcomes listed above are the recorded implementation checks, not implied fresh runs after every documentation edit.

### Configuration reference

| Variable | Purpose / requirement |
|---|---|
| `FIBER_MODE` | Explicit `demo` or `live`; live errors fail closed |
| `FIBER_RPC_URL` | Private receiver-node RPC URL |
| `FIBER_PAYER_RPC_URL` | Separate optional operator-payer RPC; never silently reuse receiver |
| `FIBER_RPC_TOKEN` | Optional server-side RPC bearer token |
| `FIBER_ASSET` | `CKB` or a correctly configured token symbol |
| `FIBER_ASSET_DECIMALS` / `FIBER_ASSET_TYPE_SCRIPT` | Required actual token decimals and exact script for non-CKB assets |
| `LIBSQL_URL` / `LIBSQL_AUTH_TOKEN` | Durable storage; hosted Vercel requires remote libSQL rather than local files |
| `LANDED_SECRET` | Stable 32-byte encryption/session key encoded as 64 hex characters; required explicitly in production |
| `FIBER_PAYER_ACCESS_KEY` | Server-side operator authorization; never place in browser storage or a URL |
| `FIBER_PAYER_MAX_USD` / `FIBER_PAYER_DAILY_USD` | Per-send and daily budget configuration; code defaults are $50 and $200 respectively |
| `CRON_SECRET` | Protects reconciliation/alert jobs; does **not** provision scheduling |
| `ALERT_WEBHOOK_URL` / `ALERT_WEBHOOK_TOKEN` | Optional HTTPS at-least-once alert delivery |
| `COINGECKO_API_KEY` | Optional market-data API credential |
| `NEXT_PUBLIC_SITE_URL` / `NEXT_PUBLIC_FIBER_NETWORK` | Public site/network metadata; not secret storage |

Vercel cannot reach a developer’s loopback `127.0.0.1` nodes. Configure private reachable node infrastructure, authenticated RPC, remote libSQL and the stable key before calling a hosted environment live. An overall receiver/storage readiness result does not guarantee payer spend capacity, scheduler provisioning, stablecoin liquidity or fiat payout.

Protected scheduled jobs use **GET** `/api/fiber/reconcile` and **GET** `/api/alerts/check`, with `Authorization: Bearer <CRON_SECRET>`. Provision the scheduler separately and protect that header.

## API reference

Financial mutations require same-origin JSON and `x-landed-write: 1`; sender actions are owner-scoped. Private recipient claims use capability validation. Operator payer and cron operations have additional authorization. Do not publish real capabilities or payer/cron headers in examples.

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/quote` | Indicative market quote |
| GET | `/api/corridors` | Supported quote corridors |
| GET | `/api/rate-at` | Rate-reference lookup |
| POST | `/api/fiber/quotes` | Create owned server-computed quote |
| GET | `/api/fiber/session` | Sender session information |
| POST | `/api/fiber/invoices` | Create / reuse invoice from owned quote |
| GET | `/api/fiber/invoices/[paymentHash]` | Reconcile and return permitted invoice view |
| POST | `/api/fiber/invoices/pay` | Authorized owner/operator payment |
| POST | `/api/fiber/invoices/cancel` | Eligible unpaid cancellation |
| POST | `/api/fiber/claim/preview` | Capability-based recipient preview |
| POST | `/api/fiber/claim` | Capability-authorized settlement |
| GET | `/api/fiber/history` | Owner invoice history |
| GET | `/api/fiber/node` | Mode, node, asset and persistence readiness |
| GET / POST | `/api/fiber/keysend` | Owner results / authorized invoice-free payment |
| GET / POST | `/api/fiber/pools` | Pool view / creation |
| POST | `/api/fiber/pools/contribute` | Owned-quote contribution |
| POST | `/api/fiber/pools/claim` | Aggregate capability-authorized claim |
| GET | `/api/fiber/reconcile` | Protected scheduled reconciliation |
| GET / POST / DELETE | `/api/alerts` | Owner alert management |
| POST | `/api/alerts/poll` | Owner-triggered alert check |
| GET | `/api/alerts/check` | Protected scheduled alert check |
| GET | `/api/history` | Earlier quote-history endpoint |

Source of truth: [route implementations](app/api), [API guards](lib/api.ts) and [Fiber service](lib/fiber/service.ts).

## Submission field coverage

This maps the **15 quest topics** to the relevant evidence. It is not a substitute for the author’s own reviewed responses; the quest explicitly asks applicants not to submit unedited AI-generated answers.

| # | Topic | Where to find it / what the author must supply |
|---:|---|---|
| 1 | Team update | Supply actual current team information; use N/A where the form requires it for a solo team |
| 2 | Team name | Landed is the project brand; do not invent a registered team or additional members |
| 3 | Project overview | [At a glance](#at-a-glance), [product](#product-and-user-journeys) |
| 4 | Problem / pain point | [Broader problem](#the-broader-problem), RBI chart and primary source |
| 5 | Value proposition | Recipient coordination, conditional state and receipt; [competition](#competition-and-differentiation) |
| 6 | Target audience | Proposed UAE–India beachhead and both household roles; [market](#market-research-and-opportunity) |
| 7 | Market research / size | Dated global figures, corridor arithmetic and explicit assumptions |
| 8 | Competition / differentiation | Fair primary-source matrix; no exclusive “first/cheapest” claim |
| 9 | Product-market fit | [Hypothesis and validation plan](#business-model-and-go-to-market), not claimed PMF |
| 10 | Validation / traction | [Evidence levels](#evidence), recorded technical results; no invented external traction |
| 11 | UX / onboarding / GTM | Role journeys, language support, usability gaps and staged distribution |
| 12 | Revenue / sustainability | 0.75% accounting distinction, cohort arithmetic and all-in cost constraints |
| 13 | Fiber / system design | Rendered [architecture](#architecture), real RPC methods and custody boundary |
| 14 | Technical implementation / roadmap | Source links, persistence/recovery, test results and launch gates |
| 15 | Security / regulation / risks | [Controls, custody, regulatory prerequisites and risk register](#security-custody-and-regulation) |

## Repository and media

| Path | Purpose |
|---|---|
| [`app/`](app) | Pages and API routes |
| [`components/`](components) | Family-facing and site interfaces |
| [`lib/fiber/`](lib/fiber) | RPC, assets, hold service, pools, persistence and related Fiber logic |
| [`lib/quotes.ts`](lib/quotes.ts) / [`lib/domain/transfer.ts`](lib/domain/transfer.ts) | Indicative quotes and amount/fee arithmetic |
| [`lib/database.ts`](lib/database.ts) / [`lib/security.ts`](lib/security.ts) / [`lib/api.ts`](lib/api.ts) | Durable state, secrets and API guards |
| [`test/unit/`](test/unit) / [`test/e2e/`](test/e2e) | Automated checks |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Detailed implementation invariants and trust boundaries |
| [`docs/BUSINESS.md`](docs/BUSINESS.md) | Research, market assumptions, validation and economics |
| [`docs/FIBER-LIVE.md`](docs/FIBER-LIVE.md) | Live-node setup and operations |
| [`docs/VIDEO.md`](docs/VIDEO.md) | Demonstration guidance |
| [`docs/screenshots/`](docs/screenshots) | Actual captured application evidence plus labeled scenario illustration |
| [`docs/assets/`](docs/assets) | New rendered diagrams/charts and self-contained editable SVGs |
| [`public/brand/banner.svg`](public/brand/banner.svg) | Brand-native banner source; README uses its PNG render |
| [`scripts/render-readme-assets.mjs`](scripts/render-readme-assets.mjs) | Local Playwright graphic regeneration; no paid rendering service |

**New final branded video:** [Watch on YouTube](https://youtu.be/rzCokLEp5wM) — 3:12, 1920×1080, 30fps, founder face/voice segments with captions. Local renders: `video/out/Landed-Fiber-Final.mp4` and `video/out/Landed-Fiber-Face-Final.mp4`; subtitles at `video/out/Landed-Fiber-Final.srt`. The existing [public `demo-video.mp4`](https://github.com/LSUDOKO/landed-fiber/blob/main/demo-video.mp4) is an older, different asset and remains unchanged.

The graphics use the authentic existing wordmark and black/ivory Landed theme. PNGs render reliably in GitHub Markdown; SVGs retain editable shapes/text and embedded resources. Regenerate locally with `node scripts/render-readme-assets.mjs` after installing Playwright Chromium. Existing local video fonts are embedded when available; otherwise the renderer uses portable fallback fonts. Published graphics need no remote font or image service.

### License, lineage and disclosure

Landed began as the author’s MIT-licensed remittance quote-engine prototype. This project adds the Fiber remittance/coordination layer and subsequent deep integration. That lineage is disclosed rather than presented as wholly new work. The author must independently resolve any eligibility/reuse question with the organizers.

AI-assisted research, engineering, graphics and narration are not customer evidence. The family illustration is generated; application screenshots and described local settlement results come from the actual application. Review and edit submission prose personally, and preserve all demo/testnet/commercial distinctions.

## Sources

### Market and problem evidence

1. **World Bank, 2024 remittance estimates:** worldwide $905bn, LMIC $685bn, India $129bn. [Article](https://blogs.worldbank.org/en/peoplemove/in-2024--remittance-flows-to-low--and-middle-income-countries-ar). Historical estimates, overlapping scopes.
2. **RBI, Changing Dynamics of India’s Remittances, 19 March 2025:** sixth survey covering 2023–24, amount brackets, costs, source countries and digital MTO share. [Article](https://rbi.org.in/scripts/BS_ViewBulletin.aspx?Id=23260) · [PDF](https://rbidocs.rbi.org.in/rdocs/Bulletin/PDFs/03AR190320254C8A48EE0679434B89E59CB5D5CDA361.PDF) · [Original cost chart](https://www.rbi.org.in/scripts/images/03AR19032025_7.jpg) · [Digital-mode chart](https://www.rbi.org.in/scripts/images/03AR19032025_8.jpg).
3. **World Bank Remittance Prices Worldwide, Issue 54, Q3 2025:** global $200-transfer cost benchmark 6.36%. [Report](https://remittanceprices.worldbank.org/sites/default/files/2026-04/RPW_main_report_and_annex_Q325.pdf). The benchmark was verified through the public search index; direct report retrieval was restricted during research, so no unseen annex/provider data is asserted.
4. **United Nations SDG 10.c:** reduce migrant-remittance transaction costs below 3% and eliminate corridors above 5% by 2030. [Goal 10](https://sdgs.un.org/goals/goal10).

### Competitor product sources

5. [Wise — US to India](https://wise.com/us/send-money/send-money-to-india). This specific source does not verify UAE outbound availability.
6. [Remitly — UAE to India](https://www.remitly.com/ae/en/money-transfer/send-money-to-india).
7. [LuLu Money](https://www.lulumoney.com/).

### Technical and regulatory references

8. [Fiber upstream repository](https://github.com/nervosnetwork/fiber), [RPC documentation](https://github.com/nervosnetwork/fiber/blob/develop/crates/fiber-lib/src/rpc/README.md), [invoice specification](https://github.com/nervosnetwork/fiber/blob/develop/docs/specs/payment-invoice.md).
9. [RBI — RDA/MTSS FAQ](https://www.rbi.org.in/commonman/english/scripts/FAQs.aspx?Id=1692). Historical FAQ; consult current requirements for the actual operating model.
10. [FIU-India — January 2026 VDA guidance](https://fiuindia.gov.in/pdfs/downloads/VDA08012026.pdf). Registration/AML obligations are distinct from permission for cross-border FX or payout.
11. [CBUAE — Licensing](https://centralbank.ae/en/licensing/). Authorizations depend on the regulated activity and operating role.

Research figures are attributed by publication/survey period. Missing production capabilities and unvalidated assumptions are stated where they matter, rather than hidden behind a large-market headline.
