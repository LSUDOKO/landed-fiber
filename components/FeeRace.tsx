import { formatFiat } from "@/lib/domain/money";

export const GLOBAL_AVG_COST_PCT = 6.36;
export const LANDED_FEE_PCT = 0.75;

export function FeeRace({
  fiat,
  locale,
  usdAmount,
  rate,
  quotedFeeCents,
}: {
  fiat: string;
  locale: string;
  usdAmount: number;
  rate: number;
  quotedFeeCents: number;
}) {
  if (!(usdAmount > 0) || !(rate > 0)) return null;
  const bankFeeUsd = (usdAmount * GLOBAL_AVG_COST_PCT) / 100;
  const landedFeeUsd = quotedFeeCents / 100;
  const savedFiat = (bankFeeUsd - landedFeeUsd) * rate;
  const fmt = (v: number) => formatFiat(v, fiat, locale);
  const fmtUsd = (v: number) => formatFiat(v, "USD", "en-US");
  return (
    <section className="panel" aria-labelledby="feerace-h">
      <h3 id="feerace-h">Illustrative fee comparison</h3>
      <dl className="rows" style={{ marginTop: ".5rem" }}>
        <div>
          <dt>Historical global benchmark (6.36%)</dt>
          <dd>{fmtUsd(bankFeeUsd)}</dd>
        </div>
        <div>
          <dt>Quoted fee allocation (rounded 0.75%)</dt>
          <dd>{fmtUsd(landedFeeUsd)}</dd>
        </div>
        <div className="total">
          <dt>Difference under these assumptions</dt>
          <dd>≈ {fmt(savedFiat)}</dd>
        </div>
      </dl>
      <p className="small muted" style={{ marginTop: ".4rem" }}>
        The historical World Bank 6.36% benchmark is not a current corridor quote. This difference is not realized savings.
        Routing, trading, liquidity and licensed payout costs are excluded; the quoted fee is an accounting allocation, not a separately collected payment.
      </p>
    </section>
  );
}
