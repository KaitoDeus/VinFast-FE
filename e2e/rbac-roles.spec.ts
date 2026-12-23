import { test, expect, Page } from "@playwright/test";

async function loginAs(page: Page, username: string, password: string) {
  await page.goto("/login");
  await page.locator('input[type="text"], input[type="email"]').first().fill(username);
  await page.locator('input[type="password"]').first().fill(password);
  await page.locator('button[type="submit"]').click();
}

test.describe("5-Role RBAC & zero passive 401/403/500 regressions", () => {
  const cases: Array<{
    role: string;
    username: string;
    password: string;
    mustSeeHrefs: string[];
    mustHideHrefs: string[];
    expandGroups?: RegExp[];
    mustHideGroups?: RegExp[];
    landingUrl?: RegExp;
  }> = [
    {
      role: "ADMIN",
      username: "admin",
      password: "password123",
      expandGroups: [/^(Quản trị|Admin)$/i, /^(Bảo hành|Warranty)$/i],
      mustSeeHrefs: ["/dashboard/admin/users", "/dashboard/preorders", "/dashboard/reports", "/dashboard/warranty/claims"],
      mustHideHrefs: [],
    },
    {
      role: "EVM_STAFF",
      username: "evmstaff",
      password: "password123",
      expandGroups: [/^(Bảo hành|Warranty)$/i],
      mustSeeHrefs: ["/dashboard/warranty/claims", "/dashboard/warranty/campaigns", "/dashboard/warranty/inventory"],
      mustHideHrefs: ["/dashboard/admin/users", "/dashboard/financials/expenses"],
      mustHideGroups: [/^(Quản trị|Admin)$/i, /^(Tài chính|Financials)$/i],
    },
    {
      role: "SC_STAFF",
      username: "scstaff",
      password: "password123",
      expandGroups: [/^(Bảo hành|Warranty)$/i],
      mustSeeHrefs: ["/dashboard/warranty/claims", "/dashboard/bookings", "/dashboard/clients", "/dashboard/preorders", "/dashboard/reports"],
      mustHideHrefs: ["/dashboard/admin/users", "/dashboard/financials/payments", "/dashboard/financials/expenses"],
      mustHideGroups: [/^(Quản trị|Admin)$/i, /^(Tài chính|Financials)$/i],
    },
    {
      role: "SC_TECHNICIAN",
      username: "sctech",
      password: "password123",
      expandGroups: [/^(Bảo hành|Warranty)$/i],
      mustSeeHrefs: ["/dashboard/warranty/claims", "/dashboard/settings"],
      mustHideHrefs: ["/dashboard/admin/users", "/dashboard/financials/payments", "/dashboard/preorders"],
      mustHideGroups: [/^(Quản trị|Admin)$/i, /^(Tài chính|Financials)$/i],
    },
    {
      role: "CLIENT",
      username: "client_qa_rbac",
      password: "Password@123",
      mustSeeHrefs: ["/portal", "/dashboard/bookings", "/dashboard/settings"],
      mustHideHrefs: ["/dashboard/admin/users", "/dashboard/clients", "/dashboard/drivers", "/dashboard/financials/expenses"],
      mustHideGroups: [/^(Quản trị|Admin)$/i, /^(Tài chính|Financials)$/i, /^(Bảo hành|Warranty)$/i],
    },
  ];

  for (const tc of cases) {
    test(`${tc.role} sidebar gating & clean network responses`, async ({ page }) => {
      const badResponses: string[] = [];
      page.on("response", (res) => {
        if ([401, 403, 500].includes(res.status()) && res.url().includes("/api/v1/")) {
          badResponses.push(`${res.status()} ${res.url()}`);
        }
      });

      await loginAs(page, tc.username, tc.password);
      await page.waitForURL(tc.landingUrl ?? /\/dashboard/, { timeout: 15_000 });
      await page.waitForLoadState("networkidle");

      for (const groupRe of tc.expandGroups ?? []) {
        await page.locator("aside button", { hasText: groupRe }).first().click();
      }
      for (const groupRe of tc.mustHideGroups ?? []) {
        await expect(page.locator("aside button", { hasText: groupRe })).toHaveCount(0);
      }

      for (const href of tc.mustSeeHrefs) {
        await expect(page.locator(`aside a[href="${href}"]`).first()).toBeVisible();
      }
      for (const href of tc.mustHideHrefs) {
        await expect(page.locator(`aside a[href="${href}"]`)).toHaveCount(0);
      }

      expect(badResponses).toEqual([]);
    });
  }
});
