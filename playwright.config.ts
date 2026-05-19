import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "on-first-retry"
  },
  webServer:
    process.env.GALLERIO_E2E_MANAGED_SERVER === "1"
      ? undefined
      : {
          command: "node scripts/e2e-webserver.mjs",
          url: "http://127.0.0.1:3000/submit",
          reuseExistingServer: false
        },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } }
  ]
});
