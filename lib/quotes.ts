import "server-only";
import { exchangeDirectory, exchangeRates, simplePrice, soft, tickers } from "./coingecko/api";
import { buildQuote } from "./domain/quote";
import { getCorridor } from "./corridors";
import { ApiError } from "./api";
import { insertRecord, readRecord } from "./database";
import { capability } from "./security";
import { feeCents, fiatForCents, grossCentsForFiat, QUOTE_MINS, usdCentsFromSender } from "./domain/transfer";
import type { QuoteResponse } from "./api-types";

export async function loadQuote(fiat: string, amount: number, token: "USDC" | "USDT" = "USDC", home = "USD"): Promise<QuoteResponse> {
  const corridor = getCorridor(fiat);
  if (!corridor) throw new ApiError("Unsupported destination currency.");
  if (process.env.LANDED_TEST_FIXTURES === "1" && !process.env.VERCEL && process.env.NODE_ENV !== "production") {
    const rate = ({ INR: 83.5, IDR: 16000, TRY: 34, BRL: 5.2 } as Record<string, number>)[fiat] ?? 1;
    const venue = corridor.venues[0];
    const route = { venueId: venue.id, venueName: "Test fixture", trustScore: 5, pair: `${token}/${fiat}`, lastPrice: rate, spreadPct: 0, rateBasis: "bid" as const, rate, gross: amount * rate, withdrawalFee: null, net: amount * rate, depthUsd: 100000, depthOk: true, vsReferencePct: 0, reachable: true, lastTradedAt: new Date().toISOString(), tradeUrl: null, warnings: ["Test fixture, not live market data."] };
    const perUsd = ({ USD: 1, AED: 3.67, SGD: 1.35, AUD: 1.5, EUR: 0.95 } as Record<string, number>)[home] ?? 1;
    return { quote: { fiat, token, amount, referenceRate: rate, routes: [route], bestReachable: route, bestOverall: route, spreadAcrossVenues: null }, peg: null, home: { code: home, perUsd, cost: amount * perUsd }, corridor: { fiat, country: corridor.country, flag: corridor.flag, locale: corridor.locale }, sources: [], asOf: new Date().toISOString() };
  }
  const coin = token === "USDT" ? "tether" : "usd-coin";
  const [tk, dir, ref, fx] = await Promise.all([soft(tickers(coin, corridor.venues.map(v => v.id))), soft(exchangeDirectory()), soft(simplePrice([coin], [fiat, "usd"])), home === "USD" ? Promise.resolve(null) : soft(exchangeRates())]);
  const rate = ref.data?.[coin]?.[fiat.toLowerCase()];
  if (!tk.data || !rate) throw new ApiError("CoinGecko data is unavailable. Try again shortly.", 503);
  const quote = buildQuote({ amount, token, corridor, tickers: tk.data.tickers, exchanges: dir.data ?? {}, referenceRate: rate });
  const perUsd = home === "USD" ? 1 : (fx?.data?.rates[home.toLowerCase()]?.value ?? 0) / (fx?.data?.rates.usd?.value ?? 1);
  return { quote, peg: null, home: perUsd > 0 ? { code: home, perUsd, cost: amount * perUsd } : null, corridor: { fiat, country: corridor.country, flag: corridor.flag, locale: corridor.locale }, sources: [tk.source, ref.source, dir.source, fx?.source].filter((v): v is NonNullable<typeof v> => !!v), asOf: new Date().toISOString() };
}
export type LockedQuote = { id: string; owner: string; status: string; fiat: string; usdCents: number; feeCents: number; fiatAmount: number; rate: number; venue: string; senderCurrency: string; senderAmount: number; expiresAt: number; indicative: true; withdrawalFeeKnown: boolean; invoiceHash?: string };
export async function lockQuote(owner: string, args: { fiat: string; senderCurrency: string; amount?: string; exact?: number }) {
  const corridor = getCorridor(args.fiat)!;
  if (![...corridor.senders, "USD"].includes(args.senderCurrency)) throw new ApiError("Unsupported sender currency for this corridor.");
  const probe = await loadQuote(args.fiat, 25, "USDC", args.senderCurrency);
  const best = probe.quote.bestReachable;
  if (!best || !probe.home) throw new ApiError("No usable indicative quote or sender conversion is available.", 503);
  const cents = args.exact !== undefined ? grossCentsForFiat(args.exact, best.rate, best.withdrawalFee ?? 0) : usdCentsFromSender(args.amount ?? "", probe.home.perUsd);
  if (!cents || cents > 10_000_000 || cents < 2) throw new ApiError("Amount is outside the supported range.");
  const final = await loadQuote(args.fiat, (cents - feeCents(cents)) / 100, "USDC", args.senderCurrency);
  const route = final.quote.bestReachable;
  if (!route || route.depthOk === false) throw new ApiError("Insufficient market depth for this indicative quote.", 409);
  const finalCents = args.exact !== undefined ? grossCentsForFiat(args.exact, route.rate, route.withdrawalFee ?? 0) : cents;
  if (finalCents < 2 || finalCents > 10_000_000 || (route.depthUsd !== null && (finalCents - feeCents(finalCents)) / 100 > route.depthUsd)) throw new ApiError("Amount exceeds the supported quote or market depth.", 409);
  if (fiatForCents(finalCents, route.rate, route.withdrawalFee ?? 0) <= 0) throw new ApiError("Amount is below the known withdrawal fee.");
  const record: LockedQuote = { id: capability(), owner, status: "locked", fiat: args.fiat, usdCents: finalCents, feeCents: feeCents(finalCents), fiatAmount: args.exact ?? fiatForCents(finalCents, route.rate, route.withdrawalFee ?? 0), rate: route.rate, venue: route.venueName, senderCurrency: args.senderCurrency, senderAmount: finalCents / 100 * probe.home.perUsd, expiresAt: Date.now() + QUOTE_MINS * 60_000, indicative: true, withdrawalFeeKnown: route.withdrawalFee !== null };
  return insertRecord("quote", record);
}
export const getLockedQuote = (id: string) => readRecord<LockedQuote>(id, "quote");
