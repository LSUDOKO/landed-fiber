import { ApiError, endpoint } from "@/lib/api";
import { loadQuote } from "@/lib/quotes";
export const GET = endpoint(async ({ req }) => {
  const params = new URL(req.url).searchParams;
  const amount = Number(params.get("amount") ?? 25);
  const home = (params.get("home") ?? "USD").toUpperCase();
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100000) throw new ApiError("Amount must be between 0 and 100,000.");
  if (!/^[A-Z]{3}$/.test(home)) throw new ApiError("Invalid sender currency.");
  return loadQuote((params.get("fiat") ?? "IDR").toUpperCase(), amount, params.get("token") === "USDT" ? "USDT" : "USDC", home);
}, false);
