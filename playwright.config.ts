import { defineConfig, devices } from "@playwright/test";
import path from "node:path";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";
const useManagedServers = !process.env.PLAYWRIGHT_BASE_URL;
const node = JSON.stringify(process.execPath);
const backendRoot = path.resolve(process.cwd(), "../camera-rental-be");

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
    ...devices["Desktop Chrome"]
  },
  webServer: useManagedServers ? [
    {
      command: `PERSISTENCE_MODE=memory EMAIL_PROVIDER=log STORAGE_PROVIDER=local API_PUBLIC_ORIGIN=http://127.0.0.1:4000/api/v1 FRONTEND_ORIGIN=http://127.0.0.1:3000 ${node} dist/main.js`,
      cwd: backendRoot,
      url: "http://127.0.0.1:4000/api/v1/health",
      reuseExistingServer: true,
      timeout: 120_000
    },
    {
      command: `NEXT_PUBLIC_API_URL=http://127.0.0.1:4000/api/v1 ${node} node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 3000`,
      cwd: process.cwd(),
      url: baseURL,
      reuseExistingServer: true,
      timeout: 120_000
    }
  ] : undefined
});
