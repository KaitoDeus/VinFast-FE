---
name: vinfast-fullstack-qa
description: Verification and API contract checklist for VinFast-FE before committing and pushing.
---

# VinFast-FE QA & Verification Skill

## Verification Commands
```powershell
npx tsc --noEmit
npm run lint
npm run build
```

## Checklist
1. Confirm `/dashboard/*` stays locked to Dark Mode (`#1f1f1f`).
2. Confirm API types match `VinFast-BE` `ApiResponse<T>` and 1-based `ApiPagination`.
3. Commit and push `VinFast-FE` to `origin main`.
