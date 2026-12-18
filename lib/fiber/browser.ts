import type { InvoiceRecord } from "./store";
export type BrowserInvoice = Omit<InvoiceRecord, "owner" | "preimageCipher" | "claimCipher" | "claimHash"> & { claimCode?: string | null };
let session: Promise<void> | null = null;
export async function writeJson<T>(url: string, value: unknown, method = "POST", payerKey = ""): Promise<T> {
  session ??= fetch("/api/fiber/session", { cache: "no-store" }).then(response => { if (!response.ok) throw new Error("Sender session is unavailable."); }).catch(error => { session = null; throw error; });
  await session;
  const response = await fetch(url, { method, headers: { "content-type": "application/json", "x-landed-write": "1", ...(payerKey ? { "x-payer-key": payerKey } : {}) }, body: JSON.stringify(value), cache: "no-store" });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "Request failed. Check payment status before retrying.");
  return data as T;
}
