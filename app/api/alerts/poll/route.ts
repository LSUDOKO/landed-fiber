import { endpoint } from "@/lib/api";
import { checkAlerts, listAlerts, publicAlert } from "@/lib/alert-service";
export const POST = endpoint(async ({ owner }) => {
  await checkAlerts(owner);
  return { alerts: (await listAlerts(owner)).filter(alert => alert.status !== "removed").map(publicAlert) };
});
