import path from "node:path";
import { expect, test } from "@playwright/test";
import { loginAsAdmin, loginAsReporter } from "./support/auth";

const FIXTURE_IMAGE = path.join(__dirname, "fixtures/test-pixel.png");

// Serial: each test depends on the article state left by the previous one
// (draft -> submitted -> published), and the headline is shared across them.
test.describe.configure({ mode: "serial" });

test.describe("Reporter article workflow -> public visibility", () => {
  const headline = `E2E Workflow Article ${Date.now()}`;

  test("reporter drafts an article, uploads an image, and submits it for review", async ({
    page,
  }) => {
    await loginAsReporter(page);
    await page.goto("/reporter/articles/new", { waitUntil: "networkidle" });

    await page.fill("#headline", headline);
    await page.fill(
      "#shortDescription",
      "An end-to-end test article covering the full draft-to-publish workflow.",
    );

    await page.locator('input[type="file"]').first().setInputFiles(FIXTURE_IMAGE);
    await expect(page.locator('img[alt="Featured"]')).toBeVisible({ timeout: 15000 });

    await page.locator(".ProseMirror").click();
    await page.keyboard.type("This is the body of the end-to-end test article.");

    await page.locator('[data-slot="select-trigger"]').first().click();
    await page.locator('[data-slot="select-item"]').first().click();

    await page.click('button:has-text("Save draft")');
    await page.waitForURL(/\/reporter\/articles\/.+\/edit/, { timeout: 10000 });

    await page.click('button:has-text("Submit for review")');
    await page.waitForURL(/\/reporter\/articles$/, { timeout: 10000 });
    await expect(page.locator(`text=${headline}`)).toBeVisible();
  });

  test("admin approves and immediately publishes the article", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/admin/articles", { waitUntil: "networkidle" });

    const row = page.locator("tr", { hasText: headline });
    await expect(row).toBeVisible({ timeout: 10000 });
    await row.locator('button:has-text("Review")').click();

    await expect(page.locator('[data-slot="dialog-title"]')).toHaveText(headline);
    await page.click('button:has-text("Approve & publish now")');

    await expect(page.locator('[data-slot="dialog-content"]')).toBeHidden({ timeout: 10000 });
  });

  test("the published article is visible on the public homepage and its own page", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator(`text=${headline}`)).toBeVisible({ timeout: 10000 });

    await page.locator(`text=${headline}`).first().click();
    await expect(page).toHaveURL(/\/articles\//);
    await expect(page.locator("h1")).toHaveText(headline);
  });
});
