import { z } from "zod";
import { body, endpoint } from "@/lib/api";
import { listRecords } from "@/lib/database";
import { publicTip, refreshTip, sendTip, type Tip } from "@/lib/fiber/keysend";
export const POST = endpoint(async ({ req, owner }) => {
  const args = await body(req, z.object({ amount: z.string().max(20), key: z.string().uuid() }).strict());
  return { tip: publicTip(await sendTip(owner, args.amount, args.key, req)) };
});
export const GET = endpoint(async ({ owner }) => ({ tips: await Promise.all((await listRecords<Tip>("tip", owner)).map(async tip => publicTip(await refreshTip(tip)))) }), false);
