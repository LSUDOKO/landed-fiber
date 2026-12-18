import { fiberLive, fiberReceiver } from "@/lib/fiber/client";
import { json } from "@/lib/http";

/** Judge-friendly health check: curl this to see whether live Fiber mode is on. */
export async function GET() {
  if (!fiberLive) return json({ live: false, mode: "demo", note: "Set FIBER_RPC_URL to a running fnn node for live settlement." });
  try {
    const node = await fiberReceiver()!.nodeInfo();
    return json({ live: true, mode: "live", node });
  } catch (e) {
    return json({ live: true, mode: "live", error: e instanceof Error ? e.message : "node unreachable" }, { status: 502 });
  }
}
