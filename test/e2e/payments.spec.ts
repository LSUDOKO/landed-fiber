import { expect, test } from "@playwright/test";
test("request, funded claim, receipt and durable history", async ({ page, context }) => {
  const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
  await page.goto("/send?fiat=INR&exact=100&from=Family&reason=medicine");
  await page.getByRole("button", { name: "Reserve indicative quote for 15 minutes" }).click();
  await expect(page.getByText("Quote reservation:")).toContainText(/1[45]:/);
  await page.getByRole("button", { name: "Create Fiber hold invoice", exact: true }).click();
  await page.getByRole("button", { name: "Simulate payment", exact: true }).click();
  const link = page.getByRole("region", { name: "Share the private claim link" }).getByRole("link").first(); await expect(link).toBeVisible(); const href = await link.getAttribute("href");
  const recipient = await context.newPage(); await recipient.goto(href!); await recipient.getByRole("button", { name: "Check claim", exact: true }).click(); await recipient.getByRole("button", { name: "Claim it now", exact: true }).click();
  await expect(recipient.getByText("Fiber settlement confirmed", { exact: true })).toBeVisible();
  await recipient.getByRole("button", { name: "हिन्दी", exact: true }).click(); await expect(recipient.getByText("Fiber सेटलमेंट की पुष्टि हुई", { exact: true })).toBeVisible();
  await recipient.getByRole("button", { name: "Bahasa Indonesia", exact: true }).click(); await expect(recipient.getByText("Penyelesaian Fiber terkonfirmasi", { exact: true })).toBeVisible();
  await recipient.getByRole("link", { name: "Lihat tanda terima" }).click(); await expect(recipient.getByText("Persistent transfer receipt")).toBeVisible(); await expect(recipient.getByText("SimulatedPaid", { exact: true })).toBeVisible();
  await page.goto("/history"); await expect(page.getByRole("region", { name: "Your persistent transfer history" })).toContainText("settled"); expect(errors).toEqual([]);
  await page.screenshot({ path: `test-results/history-${test.info().project.name}.png`, fullPage: true });
});
test("cancelled invoice never exposes a claim link", async ({ page }) => {
  await page.goto("/send"); await page.getByLabel("You send (AED)").fill("10"); await page.getByRole("button", { name: "Reserve indicative quote for 15 minutes" }).click(); await page.getByRole("button", { name: "Create Fiber hold invoice", exact: true }).click(); await page.getByRole("button", { name: "Cancel unpaid invoice", exact: true }).click(); await expect(page.getByRole("button", { name: "Start another transfer" })).toBeVisible(); await expect(page.locator("#send-share")).toHaveCount(0); await expect(page.getByRole("button", { name: "Simulate payment", exact: true })).toHaveCount(0);
});
test("invalid request amounts cannot be shared", async ({ page }) => { await page.goto("/request"); await page.getByLabel(/Amount you need/).fill("-1"); await expect(page.getByRole("alert").filter({ hasText: "Enter a positive amount" })).toBeVisible(); await expect(page.getByRole("link", { name: "Share on WhatsApp" })).toHaveCount(0); });
