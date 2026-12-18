import { toBaseUnits } from "./money";

export const FEE_BPS = 75;
export const QUOTE_MINS = 15;
export const INVOICE_MINS = 60;
export function decimalCents(value: string) {
  const units = toBaseUnits(value, 2);
  return units !== null && units > 0n && units <= 10_000_000n ? Number(units) : null;
}
export const feeCents = (grossCents: number) => Math.ceil(grossCents * FEE_BPS / 10_000);
export function grossCentsForFiat(fiat: number, rate: number, withdrawal = 0) {
  const netCents = Math.ceil((fiat + withdrawal) / rate * 100 - 1e-9);
  let gross = Math.ceil(netCents * 10_000 / (10_000 - FEE_BPS));
  while (gross - feeCents(gross) < netCents) gross++;
  return gross;
}
export const fiatForCents = (cents: number, rate: number, withdrawal = 0) => (cents - feeCents(cents)) / 100 * rate - withdrawal;
export function usdCentsFromSender(amount: string, perUsd: number) {
  const units = decimalCents(amount);
  return units !== null && Number.isFinite(perUsd) && perUsd > 0 ? Math.ceil(units / perUsd - 1e-9) : null;
}
