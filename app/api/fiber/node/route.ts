import { fiberLive, fiberPayer, fiberReceiver } from "@/lib/fiber/client";
import { json } from "@/lib/http";

type ChannelLike = {
  channel_id?: string;
  state?: { state_name?: string } | string;
  local_balance?: string;
  remote_balance?: string;
  funding_amount?: string;
  up_time?: string;
};

function shapeChannels(raw: unknown): ChannelLike[] {
  const list = (raw as { channels?: ChannelLike[] })?.channels ?? [];
  return list.map((c) => ({
    channel_id: c.channel_id,
    state: c.state,
    local_balance: c.local_balance,
    remote_balance: c.remote_balance,
    funding_amount: c.funding_amount,
    up_time: c.up_time,
  }));
}

function shapeNode(raw: unknown) {
  const n = raw as Record<string, unknown> | null;
  if (!n) return null;
  return {
    pubkey: n.pubkey,
    version: n.version,
    commit_hash: n.commit_hash,
    node_name: n.node_name,
    chain_hash: n.chain_hash,
    channel_count: n.channel_count,
    pending_channel_count: n.pending_channel_count,
    peers_count: n.peers_count,
    open_channel_auto_accept_min_ckb_funding_amount: n.open_channel_auto_accept_min_ckb_funding_amount,
    auto_accept_channel_ckb_funding_amount: n.auto_accept_channel_ckb_funding_amount,
    tlc_fee_proportional_millionths: n.tlc_fee_proportional_millionths,
    default_funding_lock_script: n.default_funding_lock_script,
    udt_cfg_infos: n.udt_cfg_infos,
  };
}

/**
 * Judge-friendly live status: curl this to see the receiver + payer fnn
 * nodes, their channels and balances. Demo mode says so plainly.
 */
export async function GET() {
  if (!fiberLive) {
    return json({ live: false, mode: "demo", note: "Set FIBER_RPC_URL to a running fnn node for live settlement. See docs/FIBER-LIVE.md." });
  }
  const receiver = fiberReceiver();
  const payer = fiberPayer();
  const out: Record<string, unknown> = { live: true, mode: "live" };
  try {
    out.receiver = shapeNode(await receiver!.nodeInfo());
    out.receiverChannels = shapeChannels(await receiver!.listChannels());
  } catch (e) {
    out.receiverError = e instanceof Error ? e.message : "receiver unreachable";
  }
  try {
    out.payer = shapeNode(await payer!.nodeInfo());
    out.payerChannels = shapeChannels(await payer!.listChannels());
  } catch (e) {
    out.payerError = e instanceof Error ? e.message : "payer unreachable";
  }
  const hasError = Boolean(out.receiverError || out.payerError);
  return json(out, hasError ? { status: 502 } : {});
}
