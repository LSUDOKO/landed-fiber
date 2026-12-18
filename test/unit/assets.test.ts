import { afterEach, describe, expect, it, vi } from "vitest";
import { assetUnits, matchingChannel, settlementAsset } from "@/lib/fiber/assets";
afterEach(() => vi.unstubAllEnvs());
const script = { code_hash: `0x${"a".repeat(64)}`, hash_type: "type", args: "0x1122" };
const channel = { state: { state_name: "ChannelReady" }, funding_udt_type_script: script };
function token() { vi.stubEnv("FIBER_ASSET", "RUSD"); vi.stubEnv("FIBER_ASSET_DECIMALS", "6"); vi.stubEnv("FIBER_ASSET_TYPE_SCRIPT", JSON.stringify(script)); return settlementAsset(); }
describe("asset-aware settlement", () => {
  it("uses eight CKB decimals and discloses its test mapping", () => { vi.stubEnv("FIBER_ASSET", "CKB"); expect(assetUnits(10)).toBe(10_000_000n); expect(settlementAsset()).toMatchObject({ decimals: 8, demoMapping: true, script: null }); });
  it("uses configured token decimals and the actual type script", () => { const asset = token(); expect(assetUnits(123, asset)).toBe(1_230_000n); expect(asset).toMatchObject({ symbol: "RUSD", script, demoMapping: false }); });
  it("rejects missing scripts and invalid token decimals", () => { token(); vi.stubEnv("FIBER_ASSET_DECIMALS", "1"); expect(settlementAsset).toThrow(/decimals/); vi.stubEnv("FIBER_ASSET_DECIMALS", "6"); vi.stubEnv("FIBER_ASSET_TYPE_SCRIPT", "{}"); expect(settlementAsset).toThrow(/script/); });
  it("requires an enabled ready channel for the exact token script", () => { const asset = token(); expect(matchingChannel(channel, asset)).toBe(true); expect(matchingChannel({ ...channel, enabled: false }, asset)).toBe(false); expect(matchingChannel({ ...channel, state: { state_name: "ChannelClosed" } }, asset)).toBe(false); expect(matchingChannel({ ...channel, funding_udt_type_script: { ...script, args: "0x33" } }, asset)).toBe(false); expect(matchingChannel({ ...channel, funding_udt_type_script: null }, asset)).toBe(false); });
  it("does not mistake a token channel for CKB liquidity", () => { vi.stubEnv("FIBER_ASSET", "CKB"); expect(matchingChannel(channel, settlementAsset())).toBe(false); expect(matchingChannel({ ...channel, funding_udt_type_script: null }, settlementAsset())).toBe(true); });
});
