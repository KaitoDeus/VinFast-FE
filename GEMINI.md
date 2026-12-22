# GEMINI.md - VinFast-FE Context

Context guide for Gemini / Antigravity models operating in `VinFast-FE` (`vinfast-ev-platform`).

## Repository Overview
`VinFast-FE` is a Next.js 16.3 App Router frontend covering:
1. **B2C EV Landing Page (`/`):** Responsive desktop/mobile sections, Light/Dark theme (`ThemeProvider`), VI/EN i18n (`LanguageProvider`), and Pre-order modal.
2. **Auth Flows:** `/login`, `/register`, `/forgot-password` (plus `/auth/*` redirects).
3. **Fleet Dashboard (`/dashboard/*`):** Locked Dark Mode (`#1f1f1f`) covering overview, bookings, units (`/units`, `/units/[id]`), calendar, clients, drivers, financials (`/payments`, `/expenses`), GPS tracking, and messages.

## Behavioral Guardrails
1. **Read Before Editing:** Inspect [CLAUDE.md](CLAUDE.md), [MEMORY.md](MEMORY.md), and [docs/SRS.md](docs/SRS.md) before modifying pages or data layers.
2. **Theme Lock:** Never introduce a Light Mode toggle or light backgrounds inside `/dashboard/*`.
3. **Encoding Hygiene:** Use UTF-8 for all Vietnamese/English UI copy.
4. **Verification & Git:** Run `npx tsc --noEmit` and `npm run lint`, then commit and push to `origin main` inside `VinFast-FE`.
