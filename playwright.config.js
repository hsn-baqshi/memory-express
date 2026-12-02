const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./tests",
  timeout: 180000,
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:8130",
    viewport: { width: 1180, height: 820 },
    hasTouch: true,
    headless: true,
    launchOptions: { executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe" },
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "node tools/serve.js",
    url: "http://127.0.0.1:8130",
    reuseExistingServer: true,
    timeout: 15000,
    env: { PORT: "8130" },
  },
});
