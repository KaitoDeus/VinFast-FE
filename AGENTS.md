# VinFast - AGENTS.md

Instructions and guidelines for AI agents working in `VinFast-FE` (`vinfast-fe`).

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
- [CLAUDE.md](CLAUDE.md)
- [docs/SRS.md](docs/SRS.md)
- [MEMORY.md](MEMORY.md)
- [CONTRIBUTING.md](CONTRIBUTING.md)

## Tooling Hygiene (`INK-Q/agy-fast`)
- **Reads:** Use parallel `read_file` for `<=800`-line files; use `quick_outline` / `read_slices` for large files.
- **Search:** Batch `>=2` `text`/`regex`/`symbol`/`glob`/`git` queries into `batch_search`.
- **Edits & Checks:** Batch multi-file edits into `apply_edits` and parallel shell checks into `run_checks` (subagents without MCP can use `agy-fast-mcp --cli`).
