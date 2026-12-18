import "server-only";
import { capability, sameSecret, signSession, verifySession } from "./security";
import { consumeBudget } from "./database";
import { json } from "./http";
import { z } from "zod";

export class ApiError extends Error { constructor(message: string, readonly status = 400) { super(message); } }
export type ApiContext = { owner: string; req: Request };
export const idSchema = z.string().regex(/^[a-f\d]{64}$/);
export const tokenSchema = z.string().regex(/^[\w-]{43}$/);
export const fiatSchema = z.enum(["INR", "IDR", "TRY", "BRL"]);

export function existingOwner(req: Request) {
  const value = req.headers.get("cookie")?.split(";").map(x => x.trim()).find(x => x.startsWith("landed_session="))?.slice(15);
  return value ? verifySession(value) : null;
}

export function requireOwner(record: { owner: string }, owner: string) { if (record.owner !== owner) throw new ApiError("This action belongs to another sender.", 403); }
export function requireCron(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !sameSecret(req.headers.get("authorization") ?? "", `Bearer ${secret}`)) throw new ApiError("A configured cron credential is required.", 403);
}

export async function body<T>(req: Request, schema: z.ZodType<T>): Promise<T> {
  if (!req.headers.get("content-type")?.startsWith("application/json")) throw new ApiError("Expected application/json.", 415);
  const raw = await req.text();
  if (raw.length > 16_384) throw new ApiError("Request is too large.", 413);
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { throw new ApiError("Expected a JSON body."); }
  const validated = schema.safeParse(parsed);
  if (!validated.success) throw new ApiError(validated.error.issues[0]?.message ?? "Invalid request.");
  return validated.data;
}

export function endpoint(handler: (context: ApiContext) => Promise<unknown>, mutation = true, createSession = mutation) {
  return async (req: Request) => {
    let owner: string;
    try {
      if (mutation) {
        const origin = req.headers.get("origin");
        const requestUrl = new URL(req.url);
        requestUrl.host = req.headers.get("host") ?? requestUrl.host;
        if ((origin && origin !== requestUrl.origin) || req.headers.get("sec-fetch-site") === "cross-site") throw new ApiError("Cross-origin actions are not allowed.", 403);
        if (req.headers.get("x-landed-write") !== "1") throw new ApiError("Use the Landed application to perform this action.", 403);
      }
      owner = existingOwner(req) ?? capability();
      if (mutation && !await consumeBudget(`requests:${owner}:${Math.floor(Date.now() / 60_000)}`, 1, 40)) throw new ApiError("Too many actions. Try again in one minute.", 429);
      const result = await handler({ req, owner });
      const response = result instanceof Response ? result : json(result);
      if (createSession && !existingOwner(req)) response.headers.append("set-cookie", `landed_session=${signSession(owner)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${new URL(req.url).protocol === "https:" ? "; Secure" : ""}`);
      return response;
    } catch (e) {
      return json({ error: e instanceof ApiError ? e.message : "Service unavailable. Check configuration and payment status before retrying." }, { status: e instanceof ApiError ? e.status : 503 });
    }
  };
}

export async function authorizePayer(req: Request, owner: string, cents: number) {
  const key = process.env.FIBER_PAYER_ACCESS_KEY;
  const local = process.env.NODE_ENV !== "production" && !process.env.VERCEL && ["localhost", "127.0.0.1", "[::1]"].includes(new URL(req.url).hostname);
  if (!local && (!key || !sameSecret(req.headers.get("x-payer-key") ?? "", key))) throw new ApiError("Pay with your own Fiber wallet. Operator-funded payment requires authorized demo access.", 403);
  const perSend = Number(process.env.FIBER_PAYER_MAX_USD ?? "50") * 100;
  const daily = Number(process.env.FIBER_PAYER_DAILY_USD ?? "200") * 100;
  if (cents > perSend || !await consumeBudget(`payer:${owner}:${new Date().toISOString().slice(0, 10)}`, cents, daily)) throw new ApiError("Operator-payer allowance exceeded. Pay with your own Fiber wallet.", 429);
  if (!await consumeBudget(`payer-global:${new Date().toISOString().slice(0, 10)}`, cents, daily * 5)) throw new ApiError("Daily operator payment budget exhausted.", 429);
}
