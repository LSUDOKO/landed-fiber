# Business case and validation status

## Audience and problem

Initial users are Gulf/Singapore-based Indian or Indonesian workers who send money home, and family recipients comfortable with WhatsApp but unfamiliar with wallets. The proposed benefit is clearer fee/rate disclosure, reusable requests and understandable conditional-payment status.

The earlier prototype cited World Bank Remittance Prices Worldwide's 6.36% global-average fee and India remittance estimates. These historical benchmarks are context, not current corridor-specific executable pricing. This implementation has not independently refreshed those market statistics.

## Product-market fit hypothesis

A sender may prefer transparent indicative recipient value and a private claim link over an opaque transfer. The current testnet product proves conditional Fiber mechanics, not guaranteed FX or bank delivery. A licensed payout provider, real stablecoin liquidity and usability testing are prerequisites for a real remittance service.

## Economics: illustrative, not realized revenue

A quoted 0.75% fee on a $200-equivalent invoice allocates $1.50 before upward cent rounding. It is an accounting line, not a separately collected on-chain fee. Routing, channel liquidity, exchange/trading costs, hosting, data and licensed payout-provider charges are not proven to fit inside it. Unknown cash-out fees remain disclosed. Do not market the difference against a global-average fee as actual savings from this prototype.

## Acquisition hypotheses

1. Request-from-home links may recruit senders through family networks.
2. Shared family goals may bring sibling contributors into the same workflow.
3. Small opt-in pilots with diaspora associations could test trust and wallet friction.
4. Begin with one properly funded, legally supported corridor before considering additional currencies.

No customer acquisition campaign, partner agreement, paid conversion, retention measurement or user interview outcome is claimed.

## Evidence levels

- Updated internal fnn tests on 18 December 2026 observed hold settlement, external payment detection, live keysend, cancellation and paid-hold recovery after restart on CKB testnet. They are technical self-tests, not external user validation.
- The automated suite exercises the real application on desktop/mobile with explicitly non-production market fixtures. It does not prove a stranger can complete the flow unaided.
- The earlier author-issued family claim trial remains outcome-pending. No testimonial or success result is inferred.
- Sender conversations remain a target, not findings. Record participant consent, device, completion time, hesitation points and verbatim feedback when real tests occur.

## External test protocol

Ask a consenting recipient to inspect and claim a small clearly labelled testnet/demo transfer without coaching. Record whether they understand the operator-controlled receiver, simulated/live distinction and unavailable bank payout. Ask senders about wallet access, rate uncertainty, expected refund timing, trust and recurring transfer needs. Avoid collecting bank credentials or private wallet keys.

## Roadmap and dependencies

1. Configure and verify durable hosted storage and private node connectivity.
2. Fund a matching RUSD/xUDT channel and verify real token invoices and keysend.
3. Secure a licensed payout-provider sandbox and disclose its fees and legal requirements.
4. Run external unaided usability tests and sender interviews before claiming product-market fit.
5. Evaluate opt-in recurring approvals and additional corridors only after the first corridor works legally and operationally.

Persistent pools and alert inboxes are implemented now. Pool settlement is coordinated across distinct invoices, not protocol-atomic. Scheduled checks and webhook delivery require operator configuration; WhatsApp delivery is not integrated.
