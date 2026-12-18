import { endpoint, requireCron } from "@/lib/api";
import { activeInvoices, updateInvoice } from "@/lib/fiber/store";
import { reconcile } from "@/lib/fiber/service";
export const GET = endpoint(async ({ req }) => {
  requireCron(req);
  const invoices = await activeInvoices();
  await Promise.all(invoices.map(async invoice => reconcile(await updateInvoice(invoice.id, current => ({ ...current, reconciledAt: Date.now() })))));
  return { checked: invoices.length };
}, false);
