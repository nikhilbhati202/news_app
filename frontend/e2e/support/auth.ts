import type { Page } from "@playwright/test";
import { generate } from "otplib";
import { ADMIN_EMAIL, ADMIN_MFA_SECRET, ADMIN_PASSWORD, REPORTER_EMAIL, REPORTER_PASSWORD } from "./credentials";

export async function loginAsReporter(page: Page) {
  await page.goto("/login", { waitUntil: "networkidle" });
  await page.fill('input[type="email"]', REPORTER_EMAIL);
  await page.fill('input[type="password"]', REPORTER_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/reporter/, { timeout: 10000 });
}

export async function loginAsAdmin(page: Page) {
  await page.goto("/login", { waitUntil: "networkidle" });
  await page.fill('input[type="email"]', ADMIN_EMAIL);
  await page.fill('input[type="password"]', ADMIN_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForTimeout(1000);

  const otpInputs = page.locator(
    'input[autocomplete="one-time-code"], [data-slot="input-otp"] input',
  );
  if (await otpInputs.count()) {
    const code = await generate({ secret: ADMIN_MFA_SECRET });
    await otpInputs.first().click();
    await page.keyboard.type(code, { delay: 30 });
    await page.click('button[type="submit"]:has-text("Verify")');
  }
  await page.waitForURL(/\/admin/, { timeout: 10000 });
}
