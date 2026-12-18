import { z } from "zod";
import { body, endpoint } from "@/lib/api";
import { invoiceForClaim, publicRecord } from "@/lib/fiber/store";
import { reconcile } from "@/lib/fiber/service";
export const POST = endpoint(async ({ req }) => {
  const { code } = await body(req, z.object({ code: z.string().trim().max(108) }).strict());
  return { invoice: publicRecord(await reconcile(await invoiceForClaim(code))) };
});
