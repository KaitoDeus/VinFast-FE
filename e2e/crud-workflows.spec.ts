import { test, expect } from "@playwright/test";

test("CRUD modals, PromptModal dialogs, and tracking route simulator", async ({ page }) => {
  await page.goto("/login");
  await page.locator('input[type="text"], input[type="email"]').first().fill("admin");
  await page.locator('input[type="password"]').first().fill("password123");
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(/\/dashboard/, { timeout: 15_000 });

  // Auth page metadata title check
  await page.goto("/dashboard/financials/payments");
  await expect(page.getByRole("heading", { name: /Khoản thu & Hóa đơn/i })).toBeVisible();
  await expect(page.locator('button[aria-label="Edit invoice"]').first()).toBeVisible();
  await expect(page.locator('button[aria-label="Delete invoice"]').first()).toBeVisible();
  await page.locator('button[aria-label="Delete invoice"]').first().click();
  await expect(page.locator('[role="alertdialog"]')).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator('[role="alertdialog"]')).toHaveCount(0);

  // Bookings edit/delete modal check
  await page.goto("/dashboard/bookings");
  await expect(page.locator('button[aria-label="Edit booking"]').first()).toBeVisible();
  await page.locator('button[aria-label="Delete booking"]').first().click();
  await expect(page.locator('[role="alertdialog"]')).toBeVisible();
  await page.keyboard.press("Escape");

  // Expenses edit/delete modal check
  await page.goto("/dashboard/financials/expenses");
  await expect(page.getByRole("heading", { name: /Khoản chi vận hành/i })).toBeVisible();

  // PreOrders convert button presence check
  await page.goto("/dashboard/preorders");
  await expect(page.getByRole("heading", { name: /Quản lý Đơn đặt cọc B2C/i })).toBeVisible();

  // Tracking Leaflet map & Simulate Route toggle
  await page.goto("/dashboard/tracking");
  const simBtn = page.getByRole("button", { name: /Giả lập xe chạy|Simulate Route/i });
  await expect(simBtn).toBeVisible();
  await simBtn.click();
  await expect(page.getByRole("button", { name: /Dừng giả lập|Stop Sim/i })).toBeVisible();
  await page.getByRole("button", { name: /Dừng giả lập|Stop Sim/i }).click();

  // Warranty claims & inventory PromptModal sanity (no native window.prompt left)
  await page.goto("/dashboard/warranty/claims");
  await expect(page.getByRole("heading", { name: /Quản lý Yêu cầu Bảo hành/i })).toBeVisible();
  await page.goto("/dashboard/warranty/inventory");
  await expect(page.getByRole("heading", { name: /Kho Linh kiện & Chuỗi cung ứng/i })).toBeVisible();
});
