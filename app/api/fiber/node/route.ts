import { fiberLive, fiberPayer, fiberReceiver } from "@/lib/fiber/client";
import { matchingChannel, settlementAsset } from "@/lib/fiber/assets";
import { readyDatabase } from "@/lib/database";
import { json } from "@/lib/http";
import { encrypt } from "@/lib/security";
export async function GET() {
  const out: Record<string, unknown> = { live: fiberLive, mode: fiberLive ? "live" : "demo", bankPayout: false, quoteGuarantee: false, scheduledAlerts: !!process.env.CRON_SECRET };
  try { await readyDatabase(); encrypt("readiness"); out.persistence = true; } catch { out.persistence = false; }
  try {
    const asset = settlementAsset();
    out.asset = { symbol: asset.symbol, decimals: asset.decimals, demoMapping: asset.demoMapping };
    if (fiberLive) for (const [side, node] of [["receiver", fiberReceiver()], ["payer", fiberPayer()]] as const) {
      if (!node) { out[`${side}Error`] = "Not configured"; continue; }
      try {
        const info = await node.nodeInfo();
        out[side] = { pubkey: info.pubkey, version: info.version, commit_hash: info.commit_hash, node_name: info.node_name, channel_count: info.channel_count, peers_count: info.peers_count };
        const { channels } = await node.listChannels();
        out[`${side}Channels`] = channels.map(channel => ({ channel_id: channel.channel_id, state: channel.state, local_balance: channel.local_balance, remote_balance: channel.remote_balance, funding_udt_type_script: channel.funding_udt_type_script, assetMatches: matchingChannel(channel, asset) }));
        out[`${side}AssetReady`] = channels.some(channel => matchingChannel(channel, asset) && BigInt(String(channel[side === "payer" ? "local_balance" : "remote_balance"] ?? "0x0")) > 0n);
      } catch { out[`${side}Error`] = "Node unreachable"; }
    }
  } catch { out.assetError = "Settlement asset is not configured correctly"; }
  out.ready = out.persistence === true && (!fiberLive || (out.receiverAssetReady === true && !out.receiverError));
  return json(out);
}
