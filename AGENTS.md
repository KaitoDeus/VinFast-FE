# VinFast EV Platform - AGENTS.md

Instructions and guidelines for AI agents working in `VinFast-FE` (`vinfast-ev-platform`).

## Stack Overview
- **Next.js 16.3** App Router
- **React 19.2** & **TypeScript 5** (`strict: true`)
- **Tailwind CSS v4** with CSS Variables
- **Lucide React** Icons

## Mandatory Rules
- **Dashboard Theme**: The dashboard (`/dashboard/*`) is strictly locked to Dark Mode (`#1f1f1f`, cards `#1f1f1f`/`#262626`/`#2a2a2a`, borders `#333333`, no theme toggle in `TopHeader.tsx`).
- **Landing Page**: `/` supports Light/Dark (`ThemeProvider`) and VI/EN (`LanguageProvider`).
- **Data Flow**: Import types from `@/types` and mock data from `@/data` (or typed `@/lib/api` client when integrating `VinFast-BE`). Avoid adding new `src/domain/` OOP/DI boilerplate.
- **Quality**: Always verify TypeScript compilation (`npx tsc --noEmit`) and linting (`npm run lint`) before completing tasks.
- **Git Discipline**: `VinFast-FE` is an independent Git repo (`origin` -> `KaitoDeus/VinFast-FE.git`, branch `main`). Commit and `git push origin main` after completing and verifying a task.

## Local Skills & References
- `.agents/skills/vinfast-nextjs-frontend/SKILL.md`
- `.agents/skills/vinfast-fullstack-qa/SKILL.md`
- [CLAUDE.md](CLAUDE.md)
- [docs/SRS.md](docs/SRS.md)
- [MEMORY.md](MEMORY.md)
- [CONTRIBUTING.md](CONTRIBUTING.md)
