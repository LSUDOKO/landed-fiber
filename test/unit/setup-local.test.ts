import { afterEach, describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
const directories: string[] = [];
const script = resolve("scripts/setup-local.mjs");
function directory() { const path = mkdtempSync(join(tmpdir(), "landed-setup-test-")); directories.push(path); return path; }
function run(cwd: string) { return execFileSync(process.execPath, [script], { cwd, encoding: "utf8", stdio: "pipe" }); }
afterEach(() => { for (const directory of directories.splice(0)) rmSync(directory, { recursive: true }); });
describe("private local setup", () => {
  it("creates private demo configuration without printing its key", () => { const cwd = directory(); const output = run(cwd); const value = readFileSync(join(cwd, ".env.local"), "utf8"); const key = value.match(/LANDED_SECRET=([a-f0-9]{64})/)![1]; expect(value).toContain("FIBER_MODE=demo"); expect(output).not.toContain(key); expect(statSync(join(cwd, ".env.local")).mode & 0o777).toBe(0o600); });
  it("reuses the development key protecting outstanding holds", () => { const cwd = directory(); mkdirSync(join(cwd, ".data")); writeFileSync(join(cwd, ".data/secret"), Buffer.alloc(32, 7)); run(cwd); expect(readFileSync(join(cwd, ".env.local"), "utf8")).toContain(`LANDED_SECRET=${Buffer.alloc(32, 7).toString("hex")}`); });
  it("preserves both supported existing environment filenames", () => { for (const name of [".env", ".env.local"]) { const cwd = directory(); writeFileSync(join(cwd, name), "FIBER_MODE=live\n"); run(cwd); expect(readFileSync(join(cwd, name), "utf8")).toBe("FIBER_MODE=live\n"); if (name === ".env") expect(existsSync(join(cwd, ".env.local"))).toBe(false); } });
  it("refuses to replace an invalid existing development key", () => { const cwd = directory(); mkdirSync(join(cwd, ".data")); writeFileSync(join(cwd, ".data/secret"), Buffer.alloc(1)); expect(() => run(cwd)).toThrow(); expect(existsSync(join(cwd, ".env.local"))).toBe(false); });
});
