import { z } from "zod";
import { body, endpoint, fiatSchema, tokenSchema } from "@/lib/api";
import { createPool, poolView, requirePool } from "@/lib/fiber/pools";
export const POST = endpoint(async ({ req, owner }) => {
  const args = await body(req, z.object({ title: z.string().trim().min(1).max(80), fiat: fiatSchema, target: z.number().positive().max(1e8) }).strict());
  return { pool: await poolView(await createPool(owner, args), owner) };
});
export const GET = endpoint(async ({ req, owner }) => ({ pool: await poolView(await requirePool(tokenSchema.parse(new URL(req.url).searchParams.get("id"))), owner) }), false);
