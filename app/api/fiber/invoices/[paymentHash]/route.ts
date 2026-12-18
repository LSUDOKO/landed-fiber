import { endpoint, idSchema } from "@/lib/api";
import { reconcile, requireInvoice, senderView } from "@/lib/fiber/service";
import { publicRecord } from "@/lib/fiber/store";
export const GET = endpoint(async ({ req, owner }) => {
  const hash = idSchema.parse(new URL(req.url).pathname.split("/").pop());
  const invoice = await reconcile(await requireInvoice(hash));
  const safe = publicRecord(invoice);
  return { invoice: invoice.owner === owner ? senderView(invoice) : { ...safe, note: null, quoteId: null } };
}, false);
