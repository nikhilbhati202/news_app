import { expect, test } from "@playwright/test";
import { loginAsAdmin, loginAsReporter } from "./support/auth";
import { REPORTER_EMAIL } from "./support/credentials";

test.describe("Authentication & RBAC", () => {
  test("reporter can log in and reach their dashboard", async ({ page }) => {
    await loginAsReporter(page);
    await expect(page).toHaveURL(/\/reporter/);
    await expect(page.locator(`text=${REPORTER_EMAIL}`)).toBeVisible();
  });

  test("rejects invalid credentials with a visible error and stays on /login", async ({
    page,
  }) => {
    await page.goto("/login", { waitUntil: "networkidle" });
    await page.fill('input[type="email"]', REPORTER_EMAIL);
    await page.fill('input[type="password"]', "definitely-wrong-password");
    await page.click('button[type="submit"]');

    await expect(page.locator('[data-slot="alert-description"]')).toBeVisible({
      timeout: 5000,
    });
    await expect(page).toHaveURL(/\/login/);
  });

  test("admin can log in with an MFA challenge and reach the admin dashboard", async ({
    page,
  }) => {
    await loginAsAdmin(page);
    await expect(page).toHaveURL(/\/admin/);
  });

  test("a reporter session cannot reach admin-only routes", async ({ page }) => {
    await loginAsReporter(page);
    await page.goto("/admin", { waitUntil: "networkidle" });
    await expect(page).toHaveURL(/\/reporter/);
  });

  test("an unauthenticated visitor is redirected to /login from a protected route", async ({
    page,
  }) => {
    await page.context().clearCookies();
    await page.goto("/reporter", { waitUntil: "networkidle" });
    await expect(page).toHaveURL(/\/login/);
  });
});
