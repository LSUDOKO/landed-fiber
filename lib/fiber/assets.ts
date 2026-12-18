import "server-only";
import { z } from "zod";
import { ApiError } from "@/lib/api";
const scriptSchema = z.object({ code_hash: z.string().regex(/^0x[a-f\d]{64}$/i), hash_type: z.enum(["type", "data", "data1", "data2"]), args: z.string().regex(/^0x(?:[a-f\d]{2})*$/i) });
export type Asset = { symbol: string; decimals: number; script: z.infer<typeof scriptSchema> | null; demoMapping: boolean };
export function settlementAsset(): Asset {
  const symbol = process.env.FIBER_ASSET ?? "CKB";
  if (symbol === "CKB") return { symbol, decimals: 8, script: null, demoMapping: true };
  const decimals = Number(process.env.FIBER_ASSET_DECIMALS);
  if (!Number.isInteger(decimals) || decimals < 2 || decimals > 18) throw new ApiError("Configure token decimals between 2 and 18.", 503);
  let raw: unknown;
  try { raw = JSON.parse(process.env.FIBER_ASSET_TYPE_SCRIPT ?? ""); } catch { throw new ApiError("Configure the settlement asset type script.", 503); }
  const script = scriptSchema.safeParse(raw);
  if (!script.success) throw new ApiError("Invalid settlement asset type script.", 503);
  return { symbol, decimals, script: script.data, demoMapping: false };
}
export function assetUnits(cents: number, asset = settlementAsset()) {
  return BigInt(cents) * 10n ** BigInt(asset.decimals - 2);
}
export function matchingChannel(channel: Record<string, unknown>, asset: Asset) {
  const state = channel.state as { state_name?: string } | undefined;
  if (state?.state_name !== "ChannelReady" || channel.enabled === false) return false;
  const script = channel.funding_udt_type_script as Asset["script"];
  return asset.script ? !!script && script.code_hash === asset.script.code_hash && script.hash_type === asset.script.hash_type && script.args === asset.script.args : !script;
}
