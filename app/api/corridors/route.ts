import { CORRIDORS, isSendable } from "@/lib/corridors";
import { json } from "@/lib/http";

export function GET() {
  return json(
    CORRIDORS.map((c) => ({
      fiat: c.fiat,
      country: c.country,
      flag: c.flag,
      locale: c.locale,
      sendable: isSendable(c),
      venues: c.venues.map((v) => ({ id: v.id, quoteEnabled: v.quoteEnabled, bankPayout: false, fees: v.fees ?? null })),
    })),
  );
}
