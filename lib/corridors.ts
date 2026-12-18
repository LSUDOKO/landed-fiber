// Market sources are indicative references, not integrated exchanges or bank-payout partners.
export type Venue = {
  /** CoinGecko exchange id (rate source) */
  id: string;
  /** Eligible indicative market source; does not imply payout integration. */
  quoteEnabled: boolean;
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
      { id: "wazirx", quoteEnabled: true },
      { id: "koinpark", quoteEnabled: true },
      { id: "mudrex", quoteEnabled: true },
      { id: "koinbazar", quoteEnabled: true },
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
        quoteEnabled: true,
        fees: {
          bankWithdrawal: 10_000,
          minWithdrawal: 100_000,
          minOrder: 25_000,
          source: "https://help.indodax.com/hc/id/articles/4416646599705-Rincian-Biaya-Transaksi-di-INDODAX",
          checked: "2026-12-09",
        },
      },
      { id: "toko_crypto", quoteEnabled: true },
      { id: "bittime", quoteEnabled: true },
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
      { id: "paribu", quoteEnabled: true },
      { id: "btcturk", quoteEnabled: true },
      { id: "bitlo", quoteEnabled: true },
      { id: "cointr", quoteEnabled: true },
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
      { id: "foxbit", quoteEnabled: true },
      { id: "brasil-bitcoin", quoteEnabled: true },
    ],
  },
];

export function getCorridor(fiat: string): Corridor | null {
  return CORRIDORS.find((c) => c.fiat === fiat.toUpperCase()) ?? null;
}

export function isSendable(c: Corridor): boolean {
  return c.venues.some((v) => v.quoteEnabled);
}
