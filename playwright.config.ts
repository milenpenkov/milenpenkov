import { defineConfig, devices } from "@playwright/test";

const PORT = 3200;
// Set PLAYWRIGHT_BASE_URL to smoke-test a deployment instead of a local production build.
const REMOTE = process.env.PLAYWRIGHT_BASE_URL;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: REMOTE ?? `http://localhost:${PORT}`, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] }, testMatch: /responsive|core/ },
  ],
  webServer: REMOTE ? undefined : {
    // Requires `npm run build` first; tests run against the production build.
    command: `node node_modules/next/dist/bin/next start -p ${PORT}`,
    url: `http://localhost:${PORT}/api/health`,
    reuseExistingServer: !process.env.CI,
    env: { ASSISTANT_RATE_LIMIT_PER_MINUTE: "100" },
  },
});
