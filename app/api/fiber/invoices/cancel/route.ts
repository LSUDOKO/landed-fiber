import { z } from "zod";
import { body, endpoint, idSchema } from "@/lib/api";
import { cancelInvoice, senderView } from "@/lib/fiber/service";
export const POST = endpoint(async ({ req, owner }) => {
  const { paymentHash } = await body(req, z.object({ paymentHash: idSchema }).strict());
  return { invoice: senderView(await cancelInvoice(paymentHash, owner)) };
});
