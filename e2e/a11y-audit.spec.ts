import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Automated Accessibility Audit (@axe-core/playwright)", () => {
  const publicRoutes = ["/", "/login", "/portal"];

  for (const route of publicRoutes) {
    test(`${route} has zero critical accessibility violations`, async ({ page }) => {
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      const results = await new AxeBuilder({ page }).analyze();
      const critical = results.violations.filter((v) => v.impact === "critical");
      expect(
        critical,
        `Critical a11y violations on ${route}: ${critical.map((v) => `${v.id}: ${v.help}`).join("; ")}`
      ).toEqual([]);
    });
  }

  test("/dashboard has zero critical accessibility violations", async ({ page }) => {
    await page.goto("/login");
    await page.locator('input[type="text"], input[type="email"]').first().fill("admin");
    await page.locator('input[type="password"]').first().fill("password123");
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/dashboard/, { timeout: 15_000 });
    await page.waitForLoadState("networkidle");

    const results = await new AxeBuilder({ page }).analyze();
    const critical = results.violations.filter((v) => v.impact === "critical");
    expect(
      critical,
      `Critical a11y violations on /dashboard: ${critical.map((v) => `${v.id}: ${v.help}`).join("; ")}`
    ).toEqual([]);
  });
});
