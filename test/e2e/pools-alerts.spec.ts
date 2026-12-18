import { expect, test } from "@playwright/test";
test("a pool can be funded in another browser session", async ({ page, browser }) => {
  await page.goto("/pool"); await page.getByLabel(/Target/).fill("100"); await page.getByRole("button", { name: "Create shareable pool" }).click();
  await expect(page.getByRole("button", { name: "Copy contributor link" })).toBeVisible(); const url = page.url();
  const other = await browser.newContext(); const contributor = await other.newPage(); await contributor.goto(url); await contributor.getByLabel("Name", { exact: true }).fill("Family contributor"); await contributor.getByLabel(/Contribution \(USD/).fill("2"); await contributor.getByRole("button", { name: "Create contribution invoice" }).click(); await contributor.getByRole("button", { name: "Simulate contribution payment" }).click();
  await expect(page.getByRole("button", { name: "Claim funded pool" })).toBeEnabled(); await page.getByRole("button", { name: "Claim funded pool" }).click(); await expect(page.getByRole("button", { name: "Pool settled" })).toBeVisible(); await other.close();
});
test("persisted rate alert produces an inbox hit", async ({ page }) => {
  await page.goto("/send");
  const hit = await page.evaluate(async () => {
    await fetch("/api/fiber/session");
    const headers = { "content-type": "application/json", "x-landed-write": "1" };
    const create = await fetch("/api/alerts", { method: "POST", headers, body: JSON.stringify({ fiat: "INR", target: 80 }) });
    if (!create.ok) throw new Error("Alert creation failed");
    const result = await fetch("/api/alerts/poll", { method: "POST", headers, body: "{}" }); return result.json();
  });
  expect(hit.alerts[0].status).toBe("hit"); await page.reload(); await expect(page.getByText(/Rate alert reached:/)).toBeVisible();
});
test("keysend is labelled simulated and persists its receipt", async ({ page }) => {
  await page.goto("/request"); await page.getByRole("button", { name: "Send keysend tip", exact: true }).click(); await expect(page.getByText(/SimulatedSuccess/).first()).toBeVisible(); await page.reload(); await expect(page.getByText(/SimulatedSuccess/).first()).toBeVisible();
});
