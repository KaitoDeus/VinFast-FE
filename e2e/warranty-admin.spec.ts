import { test, expect } from "@playwright/test";

test("Warranty CRUD pages and Admin AI/Audit/Users pages load cleanly", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/login");
  await page.locator('input[type="text"], input[type="email"]').first().fill("admin");
  await page.locator('input[type="password"]').first().fill("password123");
  await page.locator('button[type="submit"]').click();
  await page.waitForURL("**/dashboard**", { timeout: 15_000 });

  for (const route of [
    "/dashboard/warranty/claims",
    "/dashboard/warranty/campaigns",
    "/dashboard/warranty/inventory",
    "/dashboard/warranty/policies",
    "/dashboard/admin/users",
    "/dashboard/admin/audit-logs",
    "/dashboard/admin/ai-insights",
  ]) {
    await page.goto(route);
    await page.waitForLoadState("networkidle");
    await expect(page.locator("main, body").first()).toBeVisible();
  }

  expect(errors).toEqual([]);
});
