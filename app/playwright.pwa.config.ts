import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests-pwa",
  use: {
    baseURL: "http://127.0.0.1:4173/Focus8/",
    channel: process.env.CI ? undefined : "msedge",
  },
  webServer: {
    command:
      "npm run build:pages && npm run preview:pages -- --host 127.0.0.1 --port 4173 --strictPort",
    url: "http://127.0.0.1:4173/Focus8/",
    reuseExistingServer: false,
    timeout: 120000,
  },
});
