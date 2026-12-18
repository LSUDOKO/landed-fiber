/**
 * Payout corridors. A corridor is "sendable" when the receiver can settle over Fiber:
 * funds sit in a Fiber hold invoice until the receiver claims, then settle to the
 * receiver's Fiber node. Venue tickers still provide the live cash-out rate quotes.
 */
export type Venue = {
  /** CoinGecko exchange id (rate source) */
  id: string;
  /** True when this corridor's quotes are backed by Fiber claim settlement. */
  fiberSettles: boolean;
  /** Cash-out fees we could verify. Anything not listed is shown as "not included". */
  fees?: { bankWithdrawal?: number; minWithdrawal?: number; minOrder?: number; source: string; checked: string };
};

export type Corridor = {
  fiat: string;
  country: string;
  flag: string;
  currencyName: string;
  locale: string;
  /** Sender currencies this corridor is marketed for (what earners abroad hold). */
  senders: string[];
  venues: Venue[];
};

export const CORRIDORS: Corridor[] = [
  {
    fiat: "INR",
    currencyName: "rupees",
    country: "India",
    flag: "🇮🇳",
    locale: "en-IN",
    senders: ["AED", "SGD", "USD"],
    venues: [
      { id: "wazirx", fiberSettles: true },
      { id: "koinpark", fiberSettles: true },
      { id: "mudrex", fiberSettles: true },
      { id: "koinbazar", fiberSettles: true },
    ],
  },
  {
    fiat: "IDR",
    currencyName: "rupiah",
    country: "Indonesia",
    flag: "🇮🇩",
    locale: "id-ID",
    senders: ["SGD", "USD", "AUD"],
    venues: [
      {
        id: "indodax",
        fiberSettles: true,
        fees: {
          bankWithdrawal: 10_000,
          minWithdrawal: 100_000,
          minOrder: 25_000,
          source: "https://help.indodax.com/hc/id/articles/4416646599705-Rincian-Biaya-Transaksi-di-INDODAX",
          checked: "2026-12-09",
        },
      },
      { id: "toko_crypto", fiberSettles: true },
      { id: "bittime", fiberSettles: true },
    ],
  },
  {
    fiat: "TRY",
    currencyName: "lira",
    country: "Türkiye",
    flag: "🇹🇷",
    locale: "tr-TR",
    senders: ["EUR", "USD"],
    venues: [
      { id: "paribu", fiberSettles: true },
      { id: "btcturk", fiberSettles: true },
      { id: "bitlo", fiberSettles: true },
      { id: "cointr", fiberSettles: true },
    ],
  },
  {
    fiat: "BRL",
    currencyName: "reais",
    country: "Brazil",
    flag: "🇧🇷",
    locale: "pt-BR",
    senders: ["USD", "EUR"],
    venues: [
      { id: "foxbit", fiberSettles: true },
      { id: "brasil-bitcoin", fiberSettles: true },
    ],
  },
];

export function getCorridor(fiat: string): Corridor | null {
  return CORRIDORS.find((c) => c.fiat === fiat.toUpperCase()) ?? null;
}

export function isSendable(c: Corridor): boolean {
  return c.venues.some((v) => v.fiberSettles);
}
