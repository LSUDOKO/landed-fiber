# Landed business case and validation

[README](../README.md) · [Architecture](ARCHITECTURE.md) · [Live setup](FIBER-LIVE.md)

Research refreshed on 19 December 2026. Every statistic below retains its actual publication/survey period. Historical market context, technical tests, future assumptions and customer evidence are separate categories.

## 1. Broader need

International family support spans household necessities, education, health and emergencies. Senders must understand cost and recipient value; families must coordinate the reason, amount, contributors and status. Landed tests recipient requests, shared goals and conditional-payment visibility above Fiber Network.

The economic problem is documented. The claimed coordination benefit remains a hypothesis: no external interviews, reduced-friction measurement or customer testimonial is invented. Existing providers already offer transparent fees, tracking and convenient recipient delivery, so the opportunity is not simply “show a recipient amount.”

## 2. Primary-source research

### Small-transfer cost burden

[![RBI survey: below-$200 transfers cost 4.6% on average versus 2.4% for $200–$500 transfers, in the same 2023–24 survey.](assets/small-transfer-costs.png)](assets/small-transfer-costs.png)

[Full resolution](assets/small-transfer-costs.png) · [Editable SVG](assets/small-transfer-costs.svg) · [RBI source](https://rbi.org.in/scripts/BS_ViewBulletin.aspx?Id=23260) · [Original Chart 7](https://www.rbi.org.in/scripts/images/03AR19032025_7.jpg)

| Observation | Value | Scope |
|---|---:|---|
| Weighted-average cost below $200 | 4.6% | India inward-remittance survey 2023–24 |
| Weighted-average cost $200–$500 | 2.4% | Same survey / period |
| Smallest bracket transaction count | Highest among reported size brackets | Same survey |
| Global $200-transfer cost benchmark | 6.36% | World Bank RPW Q3 2025 |
| UN SDG 10.c target | Below 3% by 2030 | Policy goal, not a prototype achievement |

RBI’s sixth survey included 30 authorized-dealer banks covering approximately 99% of remittance value, plus two MTOs and two fintech firms. The cost comparison demonstrates a real small-transfer burden; it does not establish that Landed’s delivered all-in cost is lower.

`$150 × 4.6% = $6.90` and `$200 × 6.36% = $12.72` are benchmark illustrations. The latter is global, not a bank-specific or UAE–India quote. Do not subtract Landed’s 0.75% accounting allocation and advertise the result as achieved customer savings.

### Global opportunity

[![World Bank 2024 estimates of overlapping remittance scopes: worldwide $905bn, LMIC $685bn and India $129bn.](assets/global-market.png)](assets/global-market.png)

[Full resolution](assets/global-market.png) · [Editable SVG](assets/global-market.svg) · [World Bank source](https://blogs.worldbank.org/en/peoplemove/in-2024--remittance-flows-to-low--and-middle-income-countries-ar)

Worldwide officially recorded flows were estimated at $905bn in 2024, including $685bn to low- and middle-income countries and $129bn to India. These are overlapping scopes, not additive market segments. They are historical estimates, not 2026 actuals or forecasts.

## 3. Proposed initial segment

The broader ambition is international family support; the proposed first research/commercial beachhead is UAE-based workers supporting family in India. This narrows distribution, language, support and delivery research without claiming one city pair defines the need.

RBI reports $118.7bn in India inward remittances for 2023–24, with UAE 19.2%, US 27.7%, UK 10.8%, Saudi Arabia 6.7% and Singapore 6.6%. GCC sources account for 38%. India-origin international migrants numbered 18.5m in 2024, with roughly half in GCC countries.

The survey’s 73.5% digital figure applies to remittances handled by surveyed MTOs—not all Indian transfers, people or households. It supports digital feasibility without proving that every target family is comfortable with this product.

| Role | Proposed job to be done | What must be tested |
|---|---|---|
| Sender abroad | Review an amount/purpose, fund it and understand status | Access to payer/funding, trust, real cost and repeat need |
| Recipient at home | Request support and understand what happened | Claim comprehension, phone/network constraints and custody awareness |
| Sibling contributors | Coordinate a shared family target | Whether pooling is useful enough to justify extra steps |
| Potential licensed partner | Operate/deliver a lawful service | Regulatory role, payout, economics and integration feasibility |

No partner is currently claimed. Language support or quote currencies alone do not enable a commercial corridor.

## 4. Market-sizing discipline

| Layer | Arithmetic / scope | Status |
|---|---|---|
| Broad context | $905bn worldwide / $685bn LMIC | Historical 2024 estimates |
| Historical UAE-source envelope | `$118.7bn × 19.2% = $22.7904bn`, approximately $22.8bn | Rough corridor context from RBI 2023–24 |
| Eligible-flow scenario | `1% × $22.8bn ≈ $228m` | Explicit assumption, not measured SAM |
| Initial cohort target | 100 active families | Planning target, not recruited users |
| Annualized cohort flow | `100 × $200 × 12 = $240,000` | Steady-state illustration |
| Larger cohort sensitivity | `1,000 × $200 × 12 = $2.4m` | Illustration, not forecast |

The RBI envelope includes the survey’s family maintenance/savings and relevant non-resident-deposit withdrawals. It is not the exact low-value household market the product can lawfully reach. RBI 2023–24 and World Bank 2024 India figures have different periods/definitions and should not be mixed as one series.

A credible SAM requires verified eligible customers, legal geography, payout availability, funded asset liquidity and reachable distribution. A credible SOM requires actual recruitment/conversion and delivery capacity. Global benchmark cost × national transfer volume is not measured national friction or Landed revenue.

## 5. Competitive position

| Alternative | Source-supported existing capability | Landed hypothesis / disadvantage |
|---|---|---|
| [Wise US→India](https://wise.com/us/send-money/send-money-to-india) | Recipient amounts, transparent fees, tracking and supported bank/UPI delivery | Conditional family coordination is the hypothesis; this page does not prove UAE outbound availability |
| [Remitly UAE→India](https://www.remitly.com/ae/en/money-transfer/send-money-to-india) | Real corridor, bank deposit, cash pickup, UPI and tracking | Landed lacks equivalent fiat delivery and operating reach |
| [LuLu Money](https://www.lulumoney.com/) | Digital international transfers, rates and tracking | Landed is a focused prototype, not comparable regulated distribution |
| Direct crypto/channel tooling | Programmable transfers for technical users | Family-facing coordination can reduce visible complexity, but does not remove custody/legal/payout requirements |

The proposed gap is **recipient request + shared goal + conditional release + inspectable state** in one family workflow. It is not proven exclusive or intrinsically cheaper. Future defensibility would require reliability, liquidity, lawful partner operations, support and trust.

## 6. Revenue and sustainability

The prototype’s 75 basis points / 0.75% is an accounting allocation in quote arithmetic. A $200-equivalent gross amount allocates $1.50 before relevant rounding. The full invoice settles to the operator receiver; there is no independent protocol fee leg and no demonstrated collected commercial revenue.

If a future lawful service collected 0.75% on a steady-state $240,000 annualized pilot flow, gross revenue would be **$1,800 per year before costs**. At the 1,000-family illustration, $2.4m flow would imply $18,000 gross. These low-cohort scenarios emphasize the need for viable operations; they are not traction or forecasts.

### Costs that must fit the eventual model

- Customer funding and actual FX/trading costs.
- Licensed bank/UPI/cash payout charges and partner margins.
- Channel liquidity capital, routing, rebalancing and chain operations.
- Hosting, persistence, market data, monitoring and backups.
- Compliance, fraud controls, support, disputes and refund administration.
- Customer acquisition and assistance for recipients.

The observed `0x0` routing fee on one local testnet payment is not a universal zero-cost guarantee. Unknown withdrawal fees remain disclosed; real total delivered cost is unmeasured.

A transparent lawful transfer charge or a coordination/infrastructure service sold to a licensed operator are possible models. Neither is validated. Avoid surprise recipient claim charges and misleading savings comparisons.

## 7. Product-market-fit hypothesis and measurement

**Hypothesis:** repeated family support benefits from recipient-led requests, shared goals and honest conditional payment status sufficiently to justify adopting a new workflow.

| Metric | Why it matters | Current evidence |
|---|---|---|
| Unaided completion by both roles | Validates actual usability | No external results supplied |
| Understanding held vs settled vs bank-delivered | Validates trust/disclosure | Internal UI and technical tests only |
| Repeat family use | Validates recurring usefulness | No retention cohort supplied |
| All-in delivered cost / margin | Validates sustainable economics | Unmeasured |
| Failed/uncertain-payment resolution | Validates protection and support | Local engineering tests, not commercial operations |
| Support requests per successful transfer | Measures operational burden | Unmeasured |

Payment counts, GitHub commits and test suites are not customer traction. The earlier author-issued family trial remains without a documented outcome used here. No interview quotation, signup, waitlist, paid conversion or letter of intent is invented.

## 8. External validation protocol

1. Recruit consenting senders and recipients in the proposed segment. Record the actual recruitment method and do not imply a partnership.
2. Ask about their current method, frequency, amount, total cost, recipient access and real failures. Collect evidence only with consent; avoid bank credentials and private wallet keys.
3. Run a clearly labeled demo/testnet task with both roles, observing without coaching. Record device/network, completion time, help needed, hesitation and verbatim feedback.
4. Ask participants to explain who holds funds, what a claim does, what `Received`/`Paid` mean, and whether bank delivery happened.
5. Compare requests/pooling with their existing workflow. Record when Landed adds friction rather than removing it.
6. Research lawful funding/payout cost and operations before any unauthorized real-money experiment.
7. Publish successes and failures separately from internal self-tests; revise or stop if trust, delivery or economics do not work.

## 9. Go-to-market and dependencies

| Stage | Distribution / operating action | Gate |
|---|---|---|
| Discovery | Small consented sender/recipient studies | Demonstrated recurring need, not an assumed universal pain |
| Testnet demonstration | Explain the product through an authentic demo | Explicit testnet/custody/no-payout disclosures |
| Partner feasibility | Explore licensed operators and a payout sandbox | Legal role, all-in cost and feasible delivery |
| Small permitted cohort | One concentrated recruitment channel with human support | Authorization, liquidity, safeguarding and refund handling |
| Expansion | Additional communities/corridors | Repeat use, delivered reliability and viable unit economics |

Potential channels include employers, diaspora/community associations and licensed providers. They are prospects, not signed relationships. No acquisition campaign, paid conversion or growth result is claimed.

## 10. Risks and commercial launch gates

- **Licensing:** determine the actual India/UAE operating role; VDA compliance does not automatically authorize FX or remittance.
- **Custody:** disclose operator control of receiver/preimages; establish safeguarding, support and recovery.
- **Liquidity:** verify funded matching channels, asset scripts and amounts, not whitelist entries.
- **Payout:** Fiber `Paid` is not bank delivery; a lawful delivery layer is still missing.
- **Reliability:** test hosted recovery, weak networks, partial pools and unknown payer states.
- **Adoption:** the claim step may deter recipients; existing providers may already solve the problem adequately.
- **Economics:** all-in costs may exceed a sustainable price.

[Current technical controls and regulatory prerequisites](../README.md#security-custody-and-regulation) · [Gated roadmap](../README.md#roadmap-and-launch-gates)

## 11. Source ledger

- [World Bank — 2024 remittance estimates](https://blogs.worldbank.org/en/peoplemove/in-2024--remittance-flows-to-low--and-middle-income-countries-ar).
- [RBI — Changing Dynamics of India’s Remittances, 19 March 2025](https://rbi.org.in/scripts/BS_ViewBulletin.aspx?Id=23260), survey 2023–24.
- [World Bank RPW — Q3 2025 report](https://remittanceprices.worldbank.org/sites/default/files/2026-04/RPW_main_report_and_annex_Q325.pdf). The 6.36% benchmark was verified via the public search index; restricted direct retrieval means no unseen annex/provider claims.
- [UN — Goal 10 / target 10.c](https://sdgs.un.org/goals/goal10).
- [Wise US→India](https://wise.com/us/send-money/send-money-to-india), [Remitly UAE→India](https://www.remitly.com/ae/en/money-transfer/send-money-to-india), [LuLu Money](https://www.lulumoney.com/).
- [RBI RDA/MTSS FAQ](https://www.rbi.org.in/commonman/english/scripts/FAQs.aspx?Id=1692), historical 2017 reference.
- [FIU January 2026 VDA guidance](https://fiuindia.gov.in/pdfs/downloads/VDA08012026.pdf), [CBUAE licensing](https://centralbank.ae/en/licensing/).

This is an evidence-backed business hypothesis, not a claim that Landed is already a licensed, profitable remittance company.
