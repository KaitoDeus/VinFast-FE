# Changelog — VinFast-FE

## [1.0.0] — 2026-12-24 (Production-Ready Release)
### Added
- **Zero ESLint Warnings (`next/image`):** Migrated all 9 `<img>` tags to `next/image` (`0 errors, 0 warnings`).
- **Route Boundaries & PWA:** Added `/dashboard/{error,loading,not-found}.tsx`, `src/app/manifest.ts` (`/manifest.webmanifest`, **35 routes**), `public/sw.js` static-only service worker, and `PwaRegister.tsx`.
- **Keyboard Shortcuts & Focus Trap:** Added `useFocusTrap.ts` on `ConfirmModal`/`PromptModal`, `ShortcutsModal.tsx` (`?` hotkey), and `aria-label`/`aria-pressed` on auth password toggles.
- **Testing & CD:** Added **Vitest `5.1.2`** (`format.test.ts`, `client.test.ts` — **`8/8` pass**, **`0` `npm audit` vulnerabilities**), `mobile-responsive.spec.ts` (`375×812`), `a11y-audit.spec.ts` (`@axe-core/playwright` — **0 critical violations**), standalone `Dockerfile` (`start:standalone`), and `.github/workflows/cd.yml` (GHCR publish + gated SSH deploy).
- **Server-side PDF & Branch Analytics UI:** Added `downloadProtectedPdf` helper, VAT Invoice PDF download button on `/dashboard/financials/payments`, Warranty Claim PDF button on `/dashboard/warranty/claims`, and Service Center & Monthly comparison tables on `/dashboard/reports`.
- **Clean User-Facing Copy:** Removed exposed API paths and internal backend/DB jargon from visible UI text.
- **Customer Portal (`/portal`):** Public VIN warranty lookup, preorder status lookup, and self-service appointment booking.
- **Online Payments & Sandbox Checkout (`/payments/sandbox-checkout`):** VNPay / MoMo / Stripe buttons on pending invoices, transactions table, and local sandbox confirmation screen.
- **PreOrders Management (`/dashboard/preorders`):** Approve/filter B2C deposits and one-click `→ Booking` conversion.
- **Reports & Settings:** `/dashboard/reports` (5 UTF-8 BOM CSV exports + Print/PDF) and `/dashboard/settings` (avatar, profile, password change).
- **Interactive Fleet Tracking (`LiveFleetMap`):** Replaced single-point `<iframe>` with `leaflet` map showing fleet markers, V-GREEN charging stations, per-vehicle dashed polyline trails, and **Giả lập xe chạy (Simulate Route)** demo mode over STOMP `/topic/telemetry/fleet`.
- **TopHeader Utilities:** `NotificationBell`, `GlobalSearch` (`Ctrl+K`), and dynamic `document.title` plus per-route `layout.tsx` metadata for `/portal`, `/payments/sandbox-checkout`, `/login`, `/register`, and `/forgot-password`.
- **Accessible Modals & Real Assets:** `ConfirmModal` and `PromptModal` (zero `window.alert`/`confirm`/`prompt`), 6 real Wikimedia Commons vehicle photos in `public/cars/*.jpg`, `aspect-[16/9]` hero image framing, Edit/Delete modals on Bookings/Invoices/Expenses.
- **CI & Playwright E2E:** `.github/workflows/ci.yml` and 7 E2E spec files (`auth-dashboard`, `landing-lcp`, `portal-features`, `stomp-realtime`, `warranty-admin`, `rbac-roles`, `crud-workflows`).

### Changed & Fixed
- Upgraded Next.js to **`16.5.3`** (Turbopack, **34 routes**, **`0` `npm audit` vulnerabilities**).
- Enabled **Dual Light/Dark Theme** across both `/` and `/dashboard/*` with WCAG AA `>=4.5:1` contrast, `11px` font floor, `#be123c` accessible CTA, full-height `/dashboard/messages` chat, and removed footer clutter inside chat.
- Enforced strict 5-role RBAC across `Sidebar`, `NotificationBell`, `DashboardOverviewClient`, `GlobalSearch`, `warranty/claims`, and `warranty/inventory` (**0 sidebar leaks, 0 passive `401/403/500`**).
- Consolidated `/auth/{login,signup,reset-password}` → redirects to `/{login,register,forgot-password}` and added JWT `exp` check in `auth-provider.tsx`.
- Deleted legacy `src/domain/`, `ServiceContainer.ts`, `mockDashboardData.ts`, and 8 unused legacy widgets.
