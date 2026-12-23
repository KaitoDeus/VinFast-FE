# Project Memory (`VinFast-FE`)

Verified architectural facts and completed MVP status in `VinFast-FE` (last verified: 2026-12-24).

## Repository & Stack
- **Repo:** `https://github.com/KaitoDeus/VinFast-FE.git` (branch `main`).
- **Stack:** Next.js `16.5.3` (App Router + Turbopack, **34 routes**), React `19.2.8`, TypeScript `5` (`strict: true`), Tailwind CSS `v4`, `lucide-react 1.31.0`, `@stomp/stompjs 7.5.0`, `leaflet 1.9.4`, `@playwright/test 1.66.1`.
- **Security & Perf:** **`0` `npm audit` vulnerabilities**, Landing LCP **`108 ms`**, GitHub Actions CI (`.github/workflows/ci.yml`).

## Resolved Technical Debt (All MVP Gaps Closed)
- [x] **Real Backend Integration:** Connected all Auth, Landing PreOrder, Customer Portal, Fleet CRUD, Calendar, Financials, Online Payments, Warranty, Inventory, Admin, AI, Audit, Reports, Telemetry, and Chat screens via `src/lib/api/` (JWT Bearer + expiry guard) and `src/lib/api/stomp.ts`.
- [x] **Legacy Data Layer Removed:** Deleted `src/domain/`, `ServiceContainer.ts`, `mockDashboardData.ts`, and 8 unused legacy widgets.
- [x] **Dual Theme & Impeccable Audit:** Enabled Light + Dark Theme across both `/` and `/dashboard/*`, fixed WCAG AA contrast (`>=4.5:1`), `11px` functional font floor, `#be123c` accessible CTA, full-height `/dashboard/messages` chat, and removed footer clutter inside chat.
- [x] **Zero Native Browser Dialogs:** Replaced all `window.alert`, `window.confirm`, and `window.prompt` calls with accessible Dual-Theme `ConfirmModal` and `PromptModal`.
- [x] **Canonical Auth & Titles:** Consolidated `/auth/{login,signup,reset-password}` → redirects to `/{login,register,forgot-password}`, added dynamic `document.title` in `TopHeader.tsx` plus route `layout.tsx` metadata for `/portal`, `/payments/sandbox-checkout`, `/login`, `/register`, and `/forgot-password`.
- [x] **Real Multi-Brand Vehicle Media:** Downloaded 6 real Wikimedia Commons JPEGs into `public/cars/` with `resolveCarImage(...)` and `aspect-[16/9]` hero framing.
- [x] **Interactive Leaflet Tracking:** Upgraded `/dashboard/tracking` from single-point `<iframe>` to `LiveFleetMap` with multi-vehicle markers, V-GREEN charging stations, per-vehicle dashed polyline trails, and `"Giả lập xe chạy"` Demo Simulator.
- [x] **Strict 5-Role RBAC:** Verified `ADMIN`, `EVM_STAFF`, `SC_STAFF`, `SC_TECHNICIAN`, and `CLIENT` with `0` sidebar leaks, `0` passive `401/403/500`, and `0` console errors.
- [x] **New Feature Modules:** `/dashboard/preorders` (incl. `→ Booking`), `/dashboard/reports` (5 UTF-8 BOM CSV exports + Print/PDF), `/dashboard/settings`, `/portal`, `/payments/sandbox-checkout`, `NotificationBell`, `GlobalSearch` (`Ctrl+K`), Edit/Delete modals on Bookings/Invoices/Expenses.

## Future Enhancements (Post-MVP)
1. Connect live VNPay/MoMo/Stripe production redirect URLs (currently local sandbox enabled via BE).
2. Add live MQTT/IoT telemetry feed when physical vehicle hardware is connected.
3. Optional Web Push notifications & offline PWA manifest.
