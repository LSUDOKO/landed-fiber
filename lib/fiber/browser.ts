import type { InvoiceRecord } from "./store";
export type BrowserInvoice = Omit<InvoiceRecord, "owner" | "preimageCipher" | "claimCipher" | "claimHash"> & { claimCode?: string | null };
export async function writeJson<T>(url: string, value: unknown, method = "POST"): Promise<T> {
  const response = await fetch(url, { method, headers: { "content-type": "application/json", "x-landed-write": "1" }, body: JSON.stringify(value), cache: "no-store" });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "Request failed. Check payment status before retrying.");
  return data as T;
}
