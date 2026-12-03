import os from "node:os";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    // Permite apontar para um Chromium já instalado (ex.: ambientes sem `playwright install`).
    launchOptions: { executablePath: process.env.PW_CHROMIUM_PATH || undefined },
  },
  projects: [
    {
      name: "iphone-11",
      use: { ...devices["iPhone 11"], defaultBrowserType: "chromium" },
    },
  ],
  webServer: {
    command: `npm run build && npm run start -- --port ${PORT}`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    // Os testes sempre usam dados fictícios, nunca a planilha real.
    // A meta é fixa aqui para os testes não dependerem do .env.local de quem roda.
    env: {
      DATA_SOURCE: "fixtures",
      MONTHLY_BUDGET: "900",
      // Os testes nunca tocam em data/planos.json de verdade.
      PLANS_FILE: path.join(os.tmpdir(), "openfinance-e2e-planos.json"),
    },
  },
});
