# GEMINI.md - VinFast-FE Context

Context guide for Gemini / Antigravity models operating in `VinFast-FE` (`vinfast-fe`).

## Repository Overview
`VinFast-FE` is a **Next.js `16.5.3` / React `19.2.8`** App Router frontend (**34 routes**, **`0` vulnerabilities**) covering:
1. **B2C Landing Page (`/`):** Responsive showcase, Dual Theme, VI/EN i18n, real `POST /api/v1/preorders` + `PreorderSuccessModal`, LCP **`108 ms`**.
2. **Public Customer Portal (`/portal`) & Sandbox Checkout (`/payments/sandbox-checkout`):** VIN warranty lookup, preorder status lookup, service appointment booking, and local VNPay/MoMo/Stripe checkout flow.
3. **Auth Suite:** `/login`, `/register`, `/forgot-password` (OTP 6-digit via Mailpit), dedicated `<title>` layouts, `/auth/*` redirects.
4. **Role-Gated Dashboard (`/dashboard/*`):** Bookings, PreOrders (`→ Booking`), Multi-brand Units (`/cars/*.jpg`), Calendar, Clients, Drivers, Financials (VNĐ + online payments), Warranty (Claims, Campaigns, Inventory, Policies), Reports (5 UTF-8 BOM CSV exports + Print/PDF), Settings, Leaflet GPS Tracking (STOMP + polyline trails + demo simulator), Full-height Chat, Admin Users/Audit/AI.

## Behavioral Guardrails
1. **Read Before Editing:** Inspect [MEMORY.md](MEMORY.md), [docs/SRS.md](docs/SRS.md), and [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) first.
2. **Dual Theme & A11y:** Maintain both Light and Dark themes on `/` and `/dashboard/*` with WCAG AA `4.5:1` contrast and `11px` font floor.
3. **Modals & RBAC:** Use `ConfirmModal`/`PromptModal` (no native prompts/alerts) and preserve strict 5-role visibility (`0` passive `401/403/500`).
4. **Verification & Git:** Run `npx tsc --noEmit`, `npm run lint`, `npm run build`, and Playwright E2E; commit and push `origin main` inside `VinFast-FE`.
