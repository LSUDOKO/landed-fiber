import { endpoint } from "@/lib/api";
import { listInvoices } from "@/lib/fiber/store";
import { reconcile, senderView } from "@/lib/fiber/service";
export const GET = endpoint(async ({ owner }) => ({ invoices: await Promise.all((await listInvoices(owner)).map(async invoice => senderView(await reconcile(invoice)))) }), false);
