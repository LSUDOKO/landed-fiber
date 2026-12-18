import { simplePrice } from "@/lib/coingecko/api";
import { getCorridor } from "@/lib/corridors";
import { bad, json } from "@/lib/http";

/**
 * Server-side rate check for alerts. Wire this to a cron (Cloudflare Cron
 * Trigger, system cron, or AlertWatcher) with ?fiat=INR&target=84.5 —
 * target is in fiat per USD. Returns whether the target rate is hit now.
 * This replaces the old page-open-only alert limitation.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const fiat = (url.searchParams.get("fiat") ?? "INR").toUpperCase();
  const corridor = getCorridor(fiat);
  if (!corridor) return bad(`Unsupported currency. Supported: INR, IDR, TRY, BRL`);
  const target = Number(url.searchParams.get("target") ?? NaN);
  try {
    const fx = await simplePrice(["usd-coin"], [fiat.toLowerCase(), "usd"]);
    const rate = fx.data?.["usd-coin"]?.[fiat.toLowerCase()];
    if (typeof rate !== "number") return json({ error: "Rate unavailable right now." }, { status: 503 });
    const hit = Number.isFinite(target) ? rate >= target : null;
    return json({ fiat, rate, target: Number.isFinite(target) ? target : null, hit, checkedAt: new Date().toISOString() });
  } catch (e) {
    return json({ error: "Rate check failed.", detail: e instanceof Error ? e.message : undefined }, { status: 503 });
  }
}
