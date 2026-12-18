# Demo video script (2 minutes)

Record at 1080p. Two browser profiles: normal (sender, “Ravi”) + incognito (receiver, “Amma”). Start the app first (`pnpm dev` or the hosted URL).

| Time | Shot | Say/do |
|---|---|---|
| 0:00 | Home, India corridor | “Sending money home costs 6.36% on average — and you can’t see your family’s amount before you send. This is Landed, on Fiber.” Type 200 → point at exact INR figure + percentile meter. |
| 0:25 | `/send` → They get exactly `5000` | “Ravi in Dubai needs his mother to get exactly ₹5,000. Landed works backwards, rounds up — she never lands short.” Point at fee-race card: bank ≈6.36% vs **0.75% printed**. |
| 0:50 | Lock rate → Create hold invoice → Pay | “Rate locked for 15 minutes. Funds lock in a Fiber hold invoice — note the timer.” Pay → “Settled in ~2 seconds.” (Live mode badge if fnn running; demo badge otherwise — say which.) |
| 1:15 | WhatsApp → claim link in incognito, switch to हिन्दी | “Amma opens WhatsApp. No wallet, no app.” Paste code → Claim → settled panel. |
| 1:40 | Receipt `/r/[paymentHash]` + `/request` quick cut | “Permanent receipt: hash, rate, seconds, savings. And she can request next month’s medicine money herself — one link.” |
| 1:55 | End card | “Landed — see exactly what lands. On Fiber.” |

Fallbacks: if live nodes fail on camera, continue in demo mode (badges say so) and show `curl /api/fiber/node` — judges reward the honesty. Pre-record the 0:50 payment segment once successfully so a flaky node never blocks the take.
