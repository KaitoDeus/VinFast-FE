import { test, expect } from "@playwright/test";

test("Portal VIN lookup, auth redirects, and admin new pages load cleanly", async ({ page }) => {
  // 1. Legacy /auth/* routes redirect to canonical paths
  await page.goto("/auth/login");
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/auth/signup");
  await expect(page).toHaveURL(/\/register$/);
  await page.goto("/auth/reset-password");
  await expect(page).toHaveURL(/\/forgot-password$/);

  // 2. Customer Portal public VIN lookup
  await page.goto("/portal");
  await expect(page.getByRole("heading", { name: /Tra cứu Bảo hành/i })).toBeVisible();
  await page.getByRole("button", { name: /Tra cứu ngay|Lookup/i }).click();
  await expect(page.getByText("VF8 Plus")).toBeVisible();
  await expect(page.getByText(/30K-888\.88/)).toBeVisible();

  // 3. Sign in as admin and verify new dashboard pages render
  await page.goto("/login");
  await page.locator('input[type="text"], input[type="email"]').first().fill("admin");
  await page.locator('input[type="password"]').fill("password123");
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/\/dashboard/);

  const checks: Array<[string, RegExp]> = [
    ["/dashboard/preorders", /Quản lý Đơn đặt cọc B2C/i],
    ["/dashboard/reports", /Trung tâm Báo cáo/i],
    ["/dashboard/settings", /Hồ sơ cá nhân/i],
    ["/dashboard/financials/payments", /Khoản thu & Hóa đơn/i],
  ];
  for (const [path, heading] of checks) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    await expect(page.locator('[role="alert"]').filter({ hasText: /\S+/ })).toHaveCount(0);
  }
});
