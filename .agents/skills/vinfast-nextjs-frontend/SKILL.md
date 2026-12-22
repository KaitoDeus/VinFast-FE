---
name: vinfast-nextjs-frontend
description: Frontend development standards and conventions for VinFast-FE (Next.js 16.3 App Router, React 19, TypeScript 5 strict, Tailwind CSS v4). Use when building or updating pages, dashboard views, components, or API integration in VinFast-FE.
---

# VinFast-FE Next.js Development Skill

## Stack & Environment
- **Framework:** Next.js 16.3.0 (App Router), React 19.2.8, TypeScript 5 (`strict: true`, `@/*` -> `./src/*`).
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`, CSS variables in `src/app/globals.css`), `lucide-react`, `clsx`, `tailwind-merge`.
- **Providers:** `ThemeProvider` (`vinfast-theme` in `localStorage`) and `LanguageProvider` (default `"vi"`, supports `"vi"` / `"en"`).

## Mandatory Conventions
1. **Theme Rules:**
   - **Dashboard (`/dashboard/*`):** Permanently locked to Dark Mode (`#1f1f1f` background, `#262626`/`#2a2a2a` cards, `#333333` borders). Never add a theme toggle to `TopHeader.tsx`.
   - **Landing Page (`/`):** Supports both Light and Dark modes plus VI/EN i18n.
2. **Data & Architecture:**
   - Follow `CLAUDE.md` ("Lean Next.js Pattern"): keep types in `src/types/` and mock data in `src/data/`. Avoid adding new OOP repository/DI boilerplate (`src/domain/`, `src/infrastructure/di/`).
   - When integrating `VinFast-BE`, centralize HTTP calls in a typed `src/lib/api/` client using `NEXT_PUBLIC_API_URL` and `ApiResponse<T>` unwrapping.
   - Keep domain data consistent with VinFast EVs and `vi-VN` VND formatting (`formatCurrency` in `src/lib/utils.ts`).
3. **Quality Gate & Git:**
   - Run `npx tsc --noEmit` and `npm run lint` before committing, then commit and `git push origin main` in `VinFast-FE`.
