# Project Memory (`VinFast-FE`)

Verified architectural facts, conventions, and known technical debt in `VinFast-FE` (last verified: 2026-12-23).

## Repository & Stack
- **Repo:** `https://github.com/KaitoDeus/VinFast-FE.git` (branch `main`).
- **Stack:** Next.js 16.3.0 (App Router), React 19.2.8, TypeScript 5 (`strict: true`, `@/*` -> `./src/*`), Tailwind CSS v4, `lucide-react`, `clsx`, `tailwind-merge`.

## Known Gaps & Technical Debt
1. **Zero Backend API Calls:** No `fetch` or `axios` calls exist in `src/`. Auth forms (`SignInForm`, `SignUpForm`, `ResetPasswordForm`), `ContactSection` pre-order, and all `/dashboard/*` CRUD actions use `setTimeout` mocks, local React state, or `alert()`/`confirm()`. No JWT storage or route protection exists.
2. **Contradictory Dual Data Layer:** `CLAUDE.md` specifies Lean Next.js Pattern (`src/types/` + `src/data/`), but `src/domain/` (`models/`, `repositories/InMemory*`, `services/`) and `src/infrastructure/di/ServiceContainer.ts` are still used by `/dashboard/calendar`, `/dashboard/clients`, `/dashboard/drivers`, `/dashboard/units`, `BookingsTable`, `FullBookingsTable`, `src/services/*`, and `src/hooks/useCarSelector.ts`. Meanwhile `/dashboard/financials/*`, `/dashboard/messages`, and `/dashboard/tracking` read directly from `@/data` (`mockDashboardData.ts`).
3. **Mock Data Domain Mismatch:** Landing page `/` showcases VinFast Klara electric scooters (VND), whereas `mockDashboardData.ts` / `MetricCards.tsx` mix USD (`$8,450`) and non-VinFast vehicles (Aston Martin, Hyundai Sonata, Chevrolet Bolt).
4. **Build/Env Note:** `node_modules` must be installed (`npm install`) before `npx tsc --noEmit` can resolve `next` and `react` type declarations.
