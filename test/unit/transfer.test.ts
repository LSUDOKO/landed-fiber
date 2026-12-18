import { describe, expect, it } from "vitest";
import { decimalCents, feeCents, fiatForCents, grossCentsForFiat, usdCentsFromSender } from "@/lib/domain/transfer";
describe("transfer arithmetic", () => {
  it("parses cents without accepting fractional pennies", () => { expect(decimalCents("1,25")).toBe(125); expect(decimalCents("1.001")).toBeNull(); expect(decimalCents("0")).toBeNull(); expect(decimalCents("-1")).toBeNull(); });
  it("converts sender currency rather than treating it as USD", () => { expect(usdCentsFromSender("200", 3.67)).toBe(5450); expect(usdCentsFromSender("10", 0)).toBeNull(); });
  it("includes the upward-rounded fee for exact targets", () => { const gross = grossCentsForFiat(100, 100.550525); expect(fiatForCents(gross, 100.550525)).toBeGreaterThanOrEqual(100); expect(fiatForCents(gross - 1, 100.550525)).toBeLessThan(100); });
  it("does not underfund across rates, targets and withdrawal fees", () => { for (const rate of [0.95, 5.2, 83.5, 100.550525, 16000]) for (const target of [0.01, 1, 100, 5000, 30000]) for (const withdrawal of [0, 10]) { const gross = grossCentsForFiat(target, rate, withdrawal); expect(fiatForCents(gross, rate, withdrawal) + 1e-8).toBeGreaterThanOrEqual(target); expect(gross - feeCents(gross)).toBeGreaterThan(0); } });
});
