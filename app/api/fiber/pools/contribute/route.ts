import { z } from "zod";
import { body, endpoint, tokenSchema } from "@/lib/api";
import { contribute } from "@/lib/fiber/pools";
import { senderView } from "@/lib/fiber/service";
export const POST = endpoint(async ({ req, owner }) => {
  const args = await body(req, z.object({ poolId: tokenSchema, quoteId: tokenSchema, name: z.string().trim().min(1).max(40) }).strict());
  return { invoice: senderView(await contribute(args.poolId, owner, args.quoteId, args.name)) };
});
