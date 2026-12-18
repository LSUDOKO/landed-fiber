import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "./test/e2e", fullyParallel: false, workers: 1, timeout: 60000,
  use: { baseURL: "http://127.0.0.1:3141", trace: "retain-on-failure", launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : {} },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }, { name: "mobile", use: { ...devices["Pixel 7"] } }],
  webServer: { command: "pnpm dev --hostname 127.0.0.1 --port 3141", url: "http://127.0.0.1:3141/api/fiber/node", reuseExistingServer: false, timeout: 120000, env: { NEXT_DIST_DIR: ".next-e2e", FIBER_MODE: "demo", LIBSQL_URL: "file:.data/e2e.db", LANDED_SECRET: "a".repeat(64), LANDED_TEST_FIXTURES: "1", CRON_SECRET: "local-e2e-only" } },
});
