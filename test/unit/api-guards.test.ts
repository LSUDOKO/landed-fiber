import { beforeAll, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { authorizePayer, body, endpoint, requireCron } from "@/lib/api";
import { signSession } from "@/lib/security";
beforeAll(() => { vi.stubEnv("LIBSQL_URL", "file::memory:"); vi.stubEnv("LANDED_SECRET", "d".repeat(64)); vi.stubEnv("CRON_SECRET", "test-cron"); });
const url = "http://localhost:3000/api/test";
const handler = endpoint(async ({ req, owner }) => ({ owner, ...await body(req, z.object({ amount: z.number().positive() }).strict()) }));
function request(headers: Record<string, string> = {}, value = "{\"amount\":1}") { return new Request(url, { method: "POST", headers: { "content-type": "application/json", "x-landed-write": "1", ...headers }, body: value }); }
describe("financial API guards", () => {
  it("rejects cross-site mutations", async () => { expect((await handler(request({ origin: "https://attacker.invalid" }))).status).toBe(403); expect((await handler(request({ "sec-fetch-site": "cross-site" }))).status).toBe(403); });
  it("uses the browser-facing Host when Next normalizes the internal URL", async () => { expect((await handler(request({ host: "127.0.0.1:3000", origin: "http://127.0.0.1:3000" }))).status).toBe(200); expect((await handler(request({ host: "127.0.0.1:3000", origin: "http://evil.invalid" }))).status).toBe(403); });
  it("requires application mutation headers", async () => { expect((await handler(request({ "x-landed-write": "0" }))).status).toBe(403); });
  it("rejects malformed, oversized and client-overridden financial bodies", async () => { expect((await handler(request({}, "{"))).status).toBe(400); expect((await handler(request({}, " ".repeat(16385)))).status).toBe(413); expect((await handler(request({}, "{\"amount\":1,\"rate\":999}"))).status).toBe(400); });
  it("keeps a verified signed sender session", async () => { const id = "a".repeat(43); const response = await handler(request({ cookie: `landed_session=${signSession(id)}` })); expect((await response.json()).owner).toBe(id); expect(response.headers.get("set-cookie")).toBeNull(); });
  it("requires the configured cron bearer secret", () => { expect(() => requireCron(new Request(url))).toThrow(); expect(() => requireCron(new Request(url, { headers: { authorization: "Bearer test-cron" } }))).not.toThrow(); });
  it("does not permit production loopback to bypass operator authorization", async () => { vi.stubEnv("NODE_ENV", "production"); vi.stubEnv("FIBER_PAYER_ACCESS_KEY", "operator-only"); try { await expect(authorizePayer(request(), "public", 10)).rejects.toThrow(/authorized/); await expect(authorizePayer(request({ "x-payer-key": "operator-only" }), "operator", 10)).resolves.toBeUndefined(); await expect(authorizePayer(request({ "x-payer-key": "operator-only" }), "operator", 5001)).rejects.toThrow(/allowance/); } finally { vi.stubEnv("NODE_ENV", "test"); } });
  it("does not reveal private exceptions", async () => { const failure = endpoint(async () => { throw new Error("private RPC token"); }); const response = await failure(request()); expect(response.status).toBe(503); expect(await response.text()).not.toContain("private RPC token"); });
});
