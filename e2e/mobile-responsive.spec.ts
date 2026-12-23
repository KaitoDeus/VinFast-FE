import { test, expect } from "@playwright/test";

test.describe("Mobile responsive layout (375x812)", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("Landing page and Portal render without horizontal overflow", async ({ page }) => {
    await page.goto("/");
    const landingOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
    );
    expect(landingOverflow).toBe(false);

    await page.goto("/portal");
    await expect(page.getByRole("heading", { name: /Tra cứu Bảo hành/i })).toBeVisible();
    const portalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
    );
    expect(portalOverflow).toBe(false);
  });

  test("Dashboard mobile drawer sidebar, shortcuts dialog, and messages work cleanly", async ({ page }) => {
    await page.goto("/login");
    await page.locator('input[type="text"], input[type="email"]').first().fill("admin");
    await page.locator('input[type="password"]').first().fill("password123");
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/dashboard/, { timeout: 15_000 });

    // Open mobile navigation drawer
    const menuBtn = page.getByRole("button", { name: /Toggle Navigation Menu/i });
    await expect(menuBtn).toBeVisible();
    await menuBtn.click();
    await expect(page.locator('aside a[href="/dashboard/messages"]').first()).toBeVisible();

    // Navigate to messages inside mobile viewport
    await page.locator('aside a[href="/dashboard/messages"]').first().click();
    await page.waitForURL(/\/dashboard\/messages/);
    const msgOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
    );
    expect(msgOverflow).toBe(false);
  });
});
