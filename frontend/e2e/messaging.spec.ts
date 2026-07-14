import { expect, test } from "@playwright/test";
import { loginAsAdmin, loginAsReporter } from "./support/auth";

test("reporter and admin exchange a real-time chat message", async ({ browser }) => {
  const reporterContext = await browser.newContext();
  const adminContext = await browser.newContext();
  const reporterPage = await reporterContext.newPage();
  const adminPage = await adminContext.newPage();

  await loginAsReporter(reporterPage);
  await loginAsAdmin(adminPage);

  await reporterPage.goto("/reporter/messages", { waitUntil: "networkidle" });
  await adminPage.goto("/admin/messages", { waitUntil: "networkidle" });
  await adminPage.waitForTimeout(800);

  const message = `E2E chat message ${Date.now()}`;
  const textarea = reporterPage.locator("textarea").first();
  await textarea.click();
  await textarea.fill(message);
  await reporterPage.click('button[aria-label="Send message"]');

  // Delivered live over the Socket.IO connection, no reload on the admin side.
  // .first() sidesteps strict-mode ambiguity: the same text legitimately
  // appears in the chat bubble, the conversation-list preview, and a toast.
  await expect(adminPage.locator(`text=${message}`).first()).toBeVisible({
    timeout: 10000,
  });

  await reporterContext.close();
  await adminContext.close();
});
