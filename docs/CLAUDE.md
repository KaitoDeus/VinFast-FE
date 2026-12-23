# VinFast-FE — AI Assistant Guide

> **Authoritative guide** for AI coding agents working in `VinFast-FE`. See also root [`CLAUDE.md`](../CLAUDE.md) and [`AGENTS.md`](../AGENTS.md).

## 1. Architecture & Stack
- **Framework:** Next.js `16.5.3` (App Router + Turbopack, **34 routes**)
- **UI & Types:** React `19.2.8`, TypeScript `5` (`strict: true`), Tailwind CSS `v4`, `lucide-react 1.31.0`
- **Realtime & Maps:** `@stomp/stompjs 7.5.0`, `leaflet 1.9.4` (`LiveFleetMap` w/ polyline trail & Demo Simulator)
- **Testing:** `@playwright/test 1.66.1` (7 E2E specs), GitHub Actions `.github/workflows/ci.yml`
- **Security:** `0` `npm audit` vulnerabilities

## 2. Project Structure
```text
VinFast-FE/
├── public/cars/                      # 6 real Wikimedia Commons vehicle JPEGs
├── src/
│   ├── app/                          # /, /portal, /payments/sandbox-checkout, /login, /register,
│   │                                 # /forgot-password, /auth/* (redirects), /dashboard/*
│   ├── components/
│   │   ├── dashboard/common/         # ConfirmModal, PromptModal, ApiErrorBanner, LoadingSkeleton
│   │   ├── dashboard/                # TopHeader, Sidebar, NotificationBell, GlobalSearch, LiveFleetMap
│   │   └── providers/                # AuthProvider (JWT exp guard), ThemeProvider, LanguageProvider
│   └── lib/                          # api/ (client.ts, stomp.ts, types.ts), format.ts
├── e2e/                              # 7 Playwright regression specs
└── docs/                             # SRS, DESIGN_SYSTEM, CLAUDE, MEMORY, specs
```

## 3. Core Rules
1. **Dual Theme (`Light #f4f6f9` / `Dark #1f1f1f`):** Both `/` and `/dashboard/*` support theme switching, WCAG AA `>=4.5:1`, `11px` floor, and `#be123c` CTA.
2. **Zero Native Dialogs:** Use `ConfirmModal` and `PromptModal` — never `window.alert`/`confirm`/`prompt`.
3. **Real Backend Integration:** Use `src/lib/api/` and `src/lib/api/stomp.ts`; do not re-introduce legacy `src/domain/`, `ServiceContainer.ts`, or `mockDashboardData.ts`.
4. **Strict 5-Role RBAC:** Keep UI visibility synchronized with `VinFast-BE` (`0` passive `401/403/500`).
5. **Verification Commands:** `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npx playwright test --workers=1`.
