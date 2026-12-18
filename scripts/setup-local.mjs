#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { resolve } from "node:path";
const directory = resolve(".data");
mkdirSync(directory, { recursive: true, mode: 0o700 });
const target = resolve(".env.local");
if (existsSync(target) || existsSync(resolve(".env"))) { console.log("Existing environment file preserved. Add the variables listed in .env.example manually."); process.exit(0); }
const keyFile = resolve(directory, "secret");
const key = existsSync(keyFile) ? readFileSync(keyFile) : randomBytes(32);
if (key.length !== 32) throw new Error("Existing development key is invalid; do not replace it while holds are outstanding.");
const secret = key.toString("hex");
writeFileSync(target, `LANDED_SECRET=${secret}\nLIBSQL_URL=file:${directory}/landed.db\nFIBER_MODE=demo\nNEXT_PUBLIC_SITE_URL=http://localhost:3000\n`, { mode: 0o600, flag: "wx" });
console.log("Created private local demo configuration. Start with pnpm dev. Configure Fiber RPC URLs separately for live testnet payments.");
