import { beforeAll, describe, expect, it, vi } from "vitest";
import { capability, decrypt, digest, encrypt, signSession, verifySession } from "@/lib/security";
beforeAll(() => vi.stubEnv("LANDED_SECRET", "b".repeat(64)));
describe("secret protection", () => {
  it("encrypts secrets with fresh nonces and authenticates ciphertext", () => { const encrypted = encrypt("never expose the preimage"); expect(decrypt(encrypted)).toBe("never expose the preimage"); expect(encrypted).not.toBe(encrypt("never expose the preimage")); const bytes = Buffer.from(encrypted, "base64url"); bytes[20] ^= 1; expect(() => decrypt(bytes.toString("base64url"))).toThrow(); });
  it("rejects forged sender sessions", () => { const id = capability(); expect(verifySession(signSession(id))).toBe(id); expect(verifySession(`${id}.${capability()}`)).toBeNull(); expect(verifySession("" )).toBeNull(); });
  it("issues high-entropy opaque capabilities", () => { const tokens = new Set(Array.from({ length: 100 }, capability)); expect(tokens.size).toBe(100); for (const token of tokens) { expect(token).toMatch(/^[\w-]{43}$/); expect(digest(token)).toHaveLength(64); } });
});
