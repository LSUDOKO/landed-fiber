import "server-only";
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

let cachedKey: Buffer | undefined;
export function secretKey() {
  if (cachedKey) return cachedKey;
  const configured = process.env.LANDED_SECRET;
  if (configured) {
    if (!/^[a-f\d]{64}$/i.test(configured)) throw new Error("LANDED_SECRET must contain 64 hexadecimal characters.");
    return cachedKey = Buffer.from(configured, "hex");
  }
  if (process.env.VERCEL || process.env.NODE_ENV === "production") throw new Error("Configure LANDED_SECRET before starting production.");
  const folder = resolve(".data");
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const path = resolve(folder, "secret");
  if (!existsSync(path)) {
    try { writeFileSync(path, randomBytes(32), { flag: "wx", mode: 0o600 }); } catch (e) { if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e; }
  }
  cachedKey = readFileSync(path);
  if (cachedKey.length !== 32) throw new Error("Invalid local encryption key.");
  return cachedKey;
}
export const capability = () => randomBytes(32).toString("base64url");
export const digest = (value: string) => createHash("sha256").update(value).digest("hex");
export function sameSecret(a: string, b: string) {
  const x = Buffer.from(a); const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
export function encrypt(value: string) {
  const iv = randomBytes(12); const cipher = createCipheriv("aes-256-gcm", secretKey(), iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString("base64url");
}
export function decrypt(value: string) {
  const bytes = Buffer.from(value, "base64url");
  const decipher = createDecipheriv("aes-256-gcm", secretKey(), bytes.subarray(0, 12));
  decipher.setAuthTag(bytes.subarray(12, 28));
  return Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString("utf8");
}
export function signSession(id: string) { return `${id}.${createHmac("sha256", secretKey()).update(id).digest("base64url")}`; }
export function verifySession(value: string) {
  const [id, signature] = value.split(".");
  if (!id || !signature || !/^[\w-]{43}$/.test(id)) return null;
  return sameSecret(signSession(id), value) ? id : null;
}
