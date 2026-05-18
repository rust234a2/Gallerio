import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "on-first-retry"
  },
  webServer: {
    command:
      "powershell -NoProfile -ExecutionPolicy Bypass -Command \"$env:DATABASE_URL='file:./e2e.db'; $env:UPLOAD_DIR='./tmp-e2e-uploads'; npm run test:e2e:setup; npm run dev\"",
    url: "http://127.0.0.1:3000/submit",
    reuseExistingServer: false
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } }
  ]
});
