import { z } from "zod";
import { body, endpoint, fiatSchema } from "@/lib/api";
import { lockQuote } from "@/lib/quotes";
const schema = z.object({ fiat: fiatSchema, senderCurrency: z.string().regex(/^[A-Z]{3}$/), amount: z.string().max(20).optional(), exact: z.number().positive().max(1e9).optional() }).strict().refine(value => (value.amount !== undefined) !== (value.exact !== undefined), "Choose a send amount or an exact target.");
export const POST = endpoint(async ({ req, owner }) => {
  const quote = await lockQuote(owner, await body(req, schema));
  const { owner: privateOwner, ...safe } = quote;
  void privateOwner;
  return { quote: safe };
});
