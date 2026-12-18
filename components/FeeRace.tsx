import { formatFiat } from "@/lib/domain/money";

/**
 * Cost comparison for the same send. The 6.36% figure is the World Bank's
 * global average total cost of sending $200 home (Remittance Prices
 * Worldwide); corridor-specific prices vary, which the card says plainly.
 * Landed's fee is its own 0.75% printed line — Fiber channel fees on testnet
 * are zero in the demo.
 */
export const GLOBAL_AVG_COST_PCT = 6.36;
export const LANDED_FEE_PCT = 0.75;

export function FeeRace({
  fiat,
  locale,
  usdAmount,
  rate,
}: {
  fiat: string;
  locale: string;
  usdAmount: number;
  rate: number;
}) {
  if (!(usdAmount > 0) || !(rate > 0)) return null;
  const bankFeeUsd = (usdAmount * GLOBAL_AVG_COST_PCT) / 100;
  const landedFeeUsd = (usdAmount * LANDED_FEE_PCT) / 100;
  const savedFiat = (bankFeeUsd - landedFeeUsd) * rate;
  const fmt = (v: number) => formatFiat(v, fiat, locale);
  const fmtUsd = (v: number) => formatFiat(v, "USD", "en-US");
  return (
    <section className="panel" aria-labelledby="feerace-h">
      <h3 id="feerace-h">What this send costs, side by side</h3>
      <dl className="rows" style={{ marginTop: ".5rem" }}>
        <div>
          <dt>Bank / agent, global average fee</dt>
          <dd>{fmtUsd(bankFeeUsd)}</dd>
        </div>
        <div>
          <dt>Landed over Fiber (0.75%)</dt>
          <dd>{fmtUsd(landedFeeUsd)}</dd>
        </div>
        <div className="total">
          <dt>Your family keeps extra</dt>
          <dd>≈ {fmt(savedFiat)}</dd>
        </div>
      </dl>
      <p className="small muted" style={{ marginTop: ".4rem" }}>
        Bank figure: World Bank Remittance Prices Worldwide global average (6.36% on a $200 send); your corridor may
        differ. Landed&apos;s fee is printed before you pay — there is no second fee at claim.
      </p>
    </section>
  );
}
