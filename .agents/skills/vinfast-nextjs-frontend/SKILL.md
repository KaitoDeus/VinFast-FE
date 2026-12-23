---
name: vinfast-nextjs-frontend
description: Frontend development standards and conventions for VinFast-FE (Next.js 16.5.3 App Router, React 19.2.8, TypeScript 5 strict, Tailwind CSS v4, Dual Theme, Leaflet + STOMP, Playwright E2E). Use when building or updating pages, dashboard views, components, or API integration in VinFast-FE.
---

# VinFast-FE Next.js Development Skill

## Stack & Environment
- **Framework:** Next.js `16.5.3` (App Router + Turbopack, **34 routes**), React `19.2.8`, TypeScript `5` (`strict: true`, `@/*` -> `./src/*`).
- **Styling:** Tailwind CSS `v4`, `lucide-react 1.31.0`, `clsx`, `tailwind-merge`.
- **Realtime & Maps:** `@stomp/stompjs 7.5.0`, `leaflet 1.9.4` (`LiveFleetMap` w/ polyline trail & Demo Simulator).
- **Providers:** `AuthProvider` (JWT expiry check), `ThemeProvider` (`vinfast-theme`), `LanguageProvider` (`vi` / `en`).

## Mandatory Conventions
1. **Dual Theme & Accessibility:** Both `/` and `/dashboard/*` support Dark (`#1f1f1f`) and Light (`#f4f6f9`) modes with WCAG AA `>=4.5:1` contrast, `11px` functional text floor, and `#be123c` accessible CTA red.
2. **Modals & Zero Native Dialogs:** Use `ConfirmModal` and `PromptModal` (`src/components/dashboard/common/`), never `window.alert`/`confirm`/`prompt`.
3. **Real API Layer & Strict RBAC:** Centralize calls in `src/lib/api/` and `src/lib/api/stomp.ts`. Never re-introduce `src/domain/`, `ServiceContainer.ts`, or `mockDashboardData.ts`. Keep UI visibility strictly aligned with `VinFast-BE` across all 5 roles.
4. **Quality Gate & Git:** Verify `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `npx playwright test --workers=1`, then commit and push `origin main` in `VinFast-FE`.
