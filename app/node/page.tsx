import type { Metadata } from "next";
import { PageShell } from "@/components/site/PageShell";
import { fiberLive, fiberPayer, fiberReceiver } from "@/lib/fiber/client";

export const metadata: Metadata = { title: "Fiber node status · Landed", description: "Live status of the Fiber nodes behind Landed: identity, peers, channels and balances." };
export const dynamic = "force-dynamic";

type ChannelLike = {
  channel_id?: string;
  state?: { state_name?: string } | string;
  local_balance?: string;
  remote_balance?: string;
  funding_amount?: string;
};

function ckb(hex: string | undefined): string {
  if (!hex) return "—";
  try {
    return `${(Number(BigInt(hex)) / 1e8).toLocaleString(undefined, { maximumFractionDigits: 4 })} CKB`;
  } catch {
    return hex;
  }
}

function stateName(c: ChannelLike): string {
  return typeof c.state === "string" ? c.state : (c.state?.state_name ?? "unknown");
}

async function nodePanel(label: string, which: "receiver" | "payer") {
  const client = which === "receiver" ? fiberReceiver() : fiberPayer();
  if (!client) return null;
  try {
    const [infoRaw, chRaw] = await Promise.all([client.nodeInfo(), client.listChannels()]);
    const info = infoRaw as Record<string, unknown>;
    const channels = ((chRaw as { channels?: ChannelLike[] })?.channels ?? []) as ChannelLike[];
    return (
      <section className="panel" aria-labelledby={`node-${which}`}>
        <h3 id={`node-${which}`}>
          {label} node {typeof info.node_name === "string" && info.node_name ? `“${info.node_name}”` : ""}
        </h3>
        <dl className="rows">
          <div>
            <dt>fnn version</dt>
            <dd>{String(info.version ?? "—")}</dd>
          </div>
          <div>
            <dt>Pubkey</dt>
            <dd style={{ wordBreak: "break-all" }}>
              <code>{String(info.pubkey ?? "—")}</code>
            </dd>
          </div>
          <div>
            <dt>Channels / peers</dt>
            <dd>
              {String(info.channel_count ?? channels.length)} / {String(info.peers_count ?? "—")}
            </dd>
          </div>
          <div>
            <dt>Auto-accepts channels ≥</dt>
            <dd>{ckb(String(info.open_channel_auto_accept_min_ckb_funding_amount ?? ""))}</dd>
          </div>
          <div>
            <dt>UDT assets whitelisted</dt>
            <dd>{Array.isArray(info.udt_cfg_infos) ? (info.udt_cfg_infos as { name?: string }[]).map((u) => u.name ?? "xUDT").join(", ") || "—" : "—"}</dd>
          </div>
          <div>
            <dt>TLC fee (millionths)</dt>
            <dd>{String(info.tlc_fee_proportional_millionths ?? "—")}</dd>
          </div>
        </dl>
        {channels.length ? (
          <ul className="venues" style={{ marginTop: ".5rem" }}>
            {channels.map((c, i) => (
              <li key={c.channel_id ?? i}>
                <span>
                  <strong>{stateName(c)}</strong>
                  <span className="tag">{c.channel_id ? `${c.channel_id.slice(0, 14)}…` : ""}</span>
                </span>
                <span className="meta">
                  local {ckb(c.local_balance)} · remote {ckb(c.remote_balance)}
                  {c.funding_amount ? ` · funded ${ckb(c.funding_amount)}` : ""}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="small muted">No channels yet — fund the payer and open one (see docs/FIBER-LIVE.md).</p>
        )}
      </section>
    );
  } catch (e) {
    return (
      <section className="panel" aria-labelledby={`node-${which}`}>
        <h3 id={`node-${which}`}>{label} node unreachable</h3>
        <p className="notice danger small">{e instanceof Error ? e.message : "RPC error"} — check FIBER_RPC_URL / FIBER_PAYER_RPC_URL.</p>
      </section>
    );
  }
}

export default async function NodePage() {
  if (!fiberLive) {
    return (
      <PageShell>
        <section className="panel" aria-labelledby="node-demo">
          <h2 id="node-demo">Demo mode — no live fnn node configured on this deployment</h2>
          <p style={{ marginTop: ".4rem" }}>
            This hosted deployment runs without RPC keys. Run two local fnn v0.10.1 testnet nodes, set <code>FIBER_RPC_URL</code> and{" "}
            <code>FIBER_PAYER_RPC_URL</code>, and this page shows live node identity, peers, channels and balances. Setup:{" "}
            <code>docs/FIBER-LIVE.md</code> · API check: <code>GET /api/fiber/node</code>.
          </p>
        </section>
      </PageShell>
    );
  }
  const [receiver, payer] = await Promise.all([nodePanel("Receiver (LSP side)", "receiver"), nodePanel("Payer (sender side)", "payer")]);
  return (
    <PageShell wide>
      <div className="stack" style={{ ["--gap" as string]: "1.25rem" }}>
        <p className="notice ok small" role="status">
          Live Fiber testnet — these are the actual fnn v0.10.1 nodes settling Landed hold invoices right now.
        </p>
        {receiver}
        {payer}
      </div>
    </PageShell>
  );
}
