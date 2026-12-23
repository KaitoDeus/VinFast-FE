# VinFast - AGENTS.md

Instructions and guidelines for AI agents working in `VinFast-FE` (`vinfast-fe`).

## Stack Overview
- **Next.js `16.5.3`** App Router + Turbopack (**34 routes**)
- **React `19.2.8`** & **TypeScript `5`** (`strict: true`, `@/*` -> `./src/*`)
- **Tailwind CSS `v4`** with Dual-Theme CSS Variables
- **`@stomp/stompjs` `7.5.0`**, **`leaflet` `1.9.4`**, **`lucide-react` `1.31.0`**, **`@playwright/test` `1.66.1`**

## Mandatory Rules
- **Dual Theme (Light & Dark):** Both `/` and `/dashboard/*` support **Dark Mode (`#1f1f1f`, default)** and **Light Mode (`#f4f6f9`)** via `ThemeProvider`. Meet WCAG AA (`>=4.5:1` contrast), `11px` functional text floor, and `#be123c` accessible CTA red.
- **No Native Browser Dialogs:** Always use `ConfirmModal` and `PromptModal` (`src/components/dashboard/common/`), never `window.alert`/`confirm`/`prompt`.
- **Real API Data Flow:** Centralize HTTP in `@/lib/api` (JWT Bearer + `ApiResponse<T>` unwrap + expiry check) and helpers in `@/lib/format` (`formatVND`, `resolveCarImage`). Never re-introduce legacy `src/domain/`, `ServiceContainer.ts`, or `mockDashboardData.ts`.
- **Strict 5-Role RBAC:** Keep Sidebar, `NotificationBell`, `GlobalSearch`, and page controls aligned 1-to-1 with `VinFast-BE` `SecurityConfig` (`0` passive `401`/`403`/`500` responses).
- **Real Media Assets:** Serve local verified images from `public/cars/*.jpg` (with `onError` fallback).
- **Quality Gate:** Run `npx tsc --noEmit`, `npm run lint`, `npm run build`, and Playwright E2E (`npx playwright test --workers=1`) before completing tasks.
- **Git Discipline:** `VinFast-FE` is an independent Git repo (`origin` -> `KaitoDeus/VinFast-FE.git`, branch `main`). Commit and `git push origin main` separately from `VinFast-BE`.

## Local Skills & References
- `.agents/skills/vinfast-nextjs-frontend/SKILL.md`
- `.agents/skills/vinfast-fullstack-qa/SKILL.md`
- `.agents/skills/unslop/SKILL.md`
- `.agents/skills/impeccable/SKILL.md`
- `.agents/skills/vercel-react-best-practices/SKILL.md`
- `.agents/skills/tailwind-design-system/SKILL.md`
- `.agents/skills/webapp-testing/SKILL.md`
- `.agents/skills/ui-ux-pro-max/SKILL.md`
- `.agents/skills/design-taste-frontend/SKILL.md`
- `.agents/skills/taste-copywriting/SKILL.md`
- `.agents/skills/diagram-design/SKILL.md`
- `.agents/skills/understand-domain/SKILL.md`
- `.agents/skills/understand-explain/SKILL.md`
- `.agents/skills/understand-onboard/SKILL.md`
- `.agents/skills/archify/SKILL.md`
- `.agents/skills/archify-pr/SKILL.md`
- `.agents/skills/vinfast-component-generator/SKILL.md`
- `.agents/skills/vinfast-data-modeling/SKILL.md`
- `.agents/skills/vinfast-ui-styleguide/SKILL.md`
- `.agents/skills/astryx/SKILL.md`
- [CLAUDE.md](CLAUDE.md) · [docs/SRS.md](docs/SRS.md) · [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)
- [MEMORY.md](MEMORY.md) · [ROADMAP.md](ROADMAP.md) · [CONTRIBUTING.md](CONTRIBUTING.md) · [CHANGELOG.md](CHANGELOG.md)

## Tooling Hygiene (`INK-Q/agy-fast`)
- **Reads:** Use parallel `read_file` for `<=800`-line files; use `quick_outline` / `read_slices` for large files.
- **Search:** Batch `>=2` `text`/`regex`/`symbol`/`glob`/`git` queries into `batch_search`.
- **Edits & Checks:** Batch multi-file edits into `apply_edits` and parallel shell checks into `run_checks`.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
