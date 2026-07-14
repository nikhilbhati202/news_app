import { expect, test } from "@playwright/test";

test.describe("Public website", () => {
  test("homepage renders latest news and category navigation", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator("h1")).toHaveText("Latest News");
    await expect(page.locator('nav[aria-label="Categories"]')).toBeVisible();
  });

  test("search finds a known seeded article", async ({ page }) => {
    // Depends on dev-database state accumulated by earlier phases (an
    // article headlined "Phase 8 Notification Test Article" exists and is
    // published) — see e2e/support/credentials.ts for the same convention.
    await page.goto("/", { waitUntil: "networkidle" });
    await page.fill("#site-search", "notification");
    await page.keyboard.press("Enter");
    await page.waitForURL(/\/search\?q=/, { timeout: 10000 });
    await expect(page.locator("text=/notification test article/i")).toBeVisible();
  });

  test("an unknown category 404s", async ({ page }) => {
    const response = await page.goto("/category/does-not-exist-xyz");
    expect(response?.status()).toBe(404);
  });

  test("sitemap.xml and robots.txt are served with staff routes disallowed", async ({
    request,
  }) => {
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBeTruthy();
    expect(await sitemap.text()).toContain("<urlset");

    const robots = await request.get("/robots.txt");
    expect(robots.ok()).toBeTruthy();
    const robotsBody = await robots.text();
    expect(robotsBody).toContain("Disallow: /admin");
    expect(robotsBody).toContain("Disallow: /reporter");
  });
});
