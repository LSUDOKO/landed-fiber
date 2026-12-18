import { z } from "zod";
import { body, endpoint, tokenSchema } from "@/lib/api";
import { createInvoice, senderView } from "@/lib/fiber/service";
export const POST = endpoint(async ({ req, owner }) => {
  const args = await body(req, z.object({ quoteId: tokenSchema, note: z.string().trim().max(160).optional() }).strict());
  return { invoice: senderView(await createInvoice(owner, args.quoteId, args.note ?? null)) };
});
