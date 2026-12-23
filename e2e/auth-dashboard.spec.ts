import { test, expect } from "@playwright/test";

test("Admin login and live dashboard navigation (no console errors)", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/login");
  await page.locator('input[type="text"], input[type="email"]').first().fill("admin");
  await page.locator('input[type="password"]').first().fill("password123");
  await page.locator('button[type="submit"]').click();

  await page.waitForURL("**/dashboard**", { timeout: 15_000 });
  await expect(page.locator("body")).toContainText("System Administrator");

  for (const route of [
    "/dashboard/bookings",
    "/dashboard/units",
    "/dashboard/calendar",
    "/dashboard/clients",
    "/dashboard/drivers",
    "/dashboard/financials/payments",
    "/dashboard/financials/expenses",
    "/dashboard/tracking",
    "/dashboard/messages",
  ]) {
    await page.goto(route);
    await expect(page.locator("main, body").first()).toBeVisible();
  }

  expect(errors).toEqual([]);
});
