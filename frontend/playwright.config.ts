import { defineConfig, devices } from "@playwright/test";

// Requires the full stack running via `docker compose up` (see README) —
// this suite drives the real app through nginx, not a dev server Playwright
// manages itself, since the app is a multi-container Docker Compose stack.
export default defineConfig({
  testDir: "./e2e",
  // Specs share seeded accounts (fixed lockout counters, MFA challenge
  // tokens, one reporter/admin conversation) — parallel runs would race on
  // that shared state, so keep everything serial and single-worker.
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:8080",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
