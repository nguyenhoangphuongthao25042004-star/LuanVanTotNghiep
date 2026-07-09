import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./uat",
  timeout: 120000 + Number(process.env.SLOWMO || 0) * 150 + Number(process.env.DEMO_PACE_MS || 0) * 20,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"], ["html", { outputFolder: "uat-report", open: "never" }]],
  use: {
    baseURL: "http://localhost:5173",
    trace: "retain-on-failure",
    screenshot: "on",
    video: "off",
    launchOptions: {
      slowMo: Number(process.env.SLOWMO || 0),
    },
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
});
