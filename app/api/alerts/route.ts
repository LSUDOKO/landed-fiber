import { z } from "zod";
import { body, endpoint, fiatSchema, tokenSchema } from "@/lib/api";
import { createAlert, listAlerts, publicAlert, removeAlert } from "@/lib/alert-service";
export const GET = endpoint(async ({ owner }) => ({ alerts: (await listAlerts(owner)).filter(alert => alert.status !== "removed").map(publicAlert), scheduled: !!process.env.CRON_SECRET }), false);
export const POST = endpoint(async ({ req, owner }) => {
  const args = await body(req, z.object({ fiat: fiatSchema, target: z.number().positive().max(1e9) }).strict());
  return { alert: publicAlert(await createAlert(owner, args.fiat, args.target)) };
});
export const DELETE = endpoint(async ({ req, owner }) => {
  const { id } = await body(req, z.object({ id: tokenSchema }).strict());
  await removeAlert(id, owner);
  return { removed: true };
});
