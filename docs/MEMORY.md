# VinFast-FE — Project Memory & Milestone Summary

> Concise snapshot; canonical version lives in root [`MEMORY.md`](../MEMORY.md).

## Completed MVP v1.0.0 (`2026-12-24`)
- **Framework:** Next.js `16.5.3` (Turbopack, **34 routes**), React `19.2.8`, TypeScript `5`, Tailwind CSS `v4`, **`0` `npm audit` vulnerabilities**.
- **Design System:** **Dual Light/Dark Theme** on `/` and `/dashboard/*`, WCAG AA `>=4.5:1`, `11px` functional font floor, `#be123c` accessible CTA, full-height `/dashboard/messages` chat without footer clutter.
- **Full Backend Integration:** REST JWT client (`src/lib/api/`) + STOMP (`src/lib/api/stomp.ts`), zero `src/domain/`, `ServiceContainer.ts`, or `mockDashboardData.ts`.
- **Key Features Shipped:**
  - B2C Landing `/` (`POST /api/v1/preorders`, LCP **`108 ms`**)
  - Public Customer Portal `/portal` (VIN warranty lookup, preorder status, self-booking)
  - Canonical Auth (`/login`, `/register`, `/forgot-password` + `/auth/*` redirects + route `<title>` layouts)
  - PreOrders (`→ Booking`), Bookings/Invoices/Expenses Edit+Delete, Reports (5 UTF-8 BOM CSV exports + Print/PDF), Settings (profile/password)
  - Online Payments (`VNPay`/`MoMo`/`Stripe` + `/payments/sandbox-checkout`)
  - Real Wikimedia vehicle photos (`public/cars/*.jpg`, `aspect-[16/9]`)
  - Interactive Leaflet `LiveFleetMap` (multi-vehicle + V-GREEN stations + polyline trails + Demo Simulator)
  - `ConfirmModal` & `PromptModal` (zero native `alert`/`confirm`/`prompt`)
  - Strict 5-role RBAC (`ADMIN`, `EVM_STAFF`, `SC_STAFF`, `SC_TECHNICIAN`, `CLIENT`) with `0` passive `401/403/500`
  - `.github/workflows/ci.yml` + 7 Playwright E2E specs
