import { endpoint, requireCron } from "@/lib/api";
import { listInvoices } from "@/lib/fiber/store";
import { reconcile } from "@/lib/fiber/service";
export const GET = endpoint(async ({ req }) => {
  requireCron(req);
  const invoices = (await listInvoices()).filter(invoice => !["settled", "cancelled", "refunded", "failed"].includes(invoice.status));
  await Promise.all(invoices.map(reconcile));
  return { checked: invoices.length };
}, false);
