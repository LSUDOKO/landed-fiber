import { z } from "zod";
import { body, endpoint, tokenSchema } from "@/lib/api";
import { claimPool } from "@/lib/fiber/pools";
export const POST = endpoint(async ({ req, owner }) => {
  const args = await body(req, z.object({ id: tokenSchema, code: tokenSchema }).strict());
  return { pool: await claimPool(args.id, args.code, owner) };
});
