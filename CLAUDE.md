# VinFast-FE - AI Agent Instructions

Authoritative project context and verification standards for AI agents working in `VinFast-FE`.

## Quick Reference Commands
- **Dev Server:** `npm run dev`
- **TypeScript Check:** `npx tsc --noEmit`
- **ESLint:** `npm run lint`
- **Production Build (Turbopack):** `npm run build`
- **Playwright E2E:** `npx playwright test --workers=1`

## Key Architectural Directives
1. **Dual Theme (`Dark #1f1f1f` + `Light #f4f6f9`):**
   - Both `/` and `/dashboard/*` support Light and Dark Mode via `ThemeProvider`.
   - Maintain WCAG AA contrast (`>=4.5:1`), `11px` functional font floor, and accessible `#be123c` primary CTA buttons.
2. **Real API Integration:**
   - All network calls go through `src/lib/api/` (JWT Bearer, `ApiResponse<T>` unwrap, expiry guard).
   - Realtime updates use `@stomp/stompjs` (`src/lib/api/stomp.ts`).
   - Do not re-create deleted `src/domain/`, `ServiceContainer.ts`, or `mockDashboardData.ts`.
3. **UI Components & Dialogs:**
   - Use `ConfirmModal` and `PromptModal` from `src/components/dashboard/common/` — zero `window.alert`/`confirm`/`prompt`.
   - Keep `GlobalSearch` (`Ctrl+K`), `NotificationBell`, and `Sidebar` strictly role-gated across all 5 roles (`ADMIN`, `EVM_STAFF`, `SC_STAFF`, `SC_TECHNICIAN`, `CLIENT`).
4. **Canonical Routes:**
   - Auth lives at `/login`, `/register`, `/forgot-password` (with `/auth/*` redirects) and per-route `metadata` `<title>` layouts.
