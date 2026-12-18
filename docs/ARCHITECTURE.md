# Architecture

```mermaid
sequenceDiagram
  participant S as Sender browser
  participant API as Landed API (Next.js)
  participant CG as CoinGecko API
  participant R as Receiver fnn node (LSP)
  participant P as Payer fnn node
  participant F as Receiver (family)
  S->>API: quote fiat + amount
  API->>CG: tickers / simple price (TTL cached, key server-side)
  CG-->>API: ranked venues
  API-->>S: exact landed amount + 0.75% fee line
  S->>API: lock rate (15m) + create hold invoice
  API->>R: new_invoice(payment_hash = sha256(preimage))
  API-->>S: claim code (public payload) + invoice link
  S->>API: pay
  API->>P: send_payment(invoice)
  P-->>API: payment accepted
  F->>API: claim code
  API->>R: settle_invoice(payment_hash, preimage)
  R-->>API: settled
  API-->>F: settled panel + receipt /r/[paymentHash]
```

## Invoice state machine

| State | Entered when | Exits to |
|---|---|---|
| `held` | Invoice created (funds locked until claim/expiry) | `paid` on payment, `expired` at timer |
| `paid` | Payer node accepted `send_payment` | `settled` on claim |
| `settled` | Receiver claims; preimage released to receiver node | terminal (idempotent re-claim) |
| `expired` → `refunded` | 60-min invoice expiry unclaimed | terminal |

Rules that protect users:

- **Pay is idempotent** — `POST /api/fiber/invoices/pay` on a paid/settled invoice returns status. On node error it returns “check status, do not pay again blindly”.
- **Claim is idempotent** — re-claiming a settled invoice returns the settled record.
- **The preimage never leaves the server** and is stripped from every API response (`publicRecord` in `lib/fiber/store.ts`).
- **Rate lock is separate from invoice expiry**: the 15-minute quote lock gates creation; the invoice itself lives 60 minutes to claim.
- **Demo mode is explicit**: without `FIBER_RPC_URL`, records are simulated and badged `demo` in UI + API. Claim codes carry the public payload (amounts/hash), so demo claims survive server restarts.

## Code map

- `lib/fiber/client.ts` — fnn JSON-RPC client (`new_invoice`, `send_payment`, `get_invoice`, `settle_invoice`, `cancel_invoice`, `node_info`)
- `lib/fiber/store.ts` — invoice records, claim-code encode/decode, expiry sweep
- `app/api/fiber/*` — invoices, pay, claim, status, node health
- `lib/coingecko/*`, `lib/domain/quote.ts` — live ranked quotes (reused quote engine, see README lineage)
- `components/SendFlow.tsx` / `ClaimFlow.tsx` / `RequestFlow.tsx` / `PoolFlow.tsx` / `Receipt.tsx` / `FeeRace.tsx` — product flows
- `app/api/alerts/poll` — server-side rate-alert check for cron wiring
