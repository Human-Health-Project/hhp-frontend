import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Serves the static export, so run `npm run build` first.
  webServer: {
    command: `npx serve out --listen ${PORT} --no-clipboard --no-port-switching`,
    url: `http://127.0.0.1:${PORT}`,
    env: { NO_UPDATE_CHECK: "1" },
    reuseExistingServer: !process.env.CI,
  },
});
