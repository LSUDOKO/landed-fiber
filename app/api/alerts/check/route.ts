import { endpoint, requireCron } from "@/lib/api";
import { checkAlerts, deliverAlerts } from "@/lib/alert-service";
export const GET = endpoint(async ({ req }) => {
  requireCron(req);
  return { checked: await checkAlerts(), webhook: await deliverAlerts() };
}, false);
