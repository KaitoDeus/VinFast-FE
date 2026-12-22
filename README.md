# VinFast-FE (`vinfast-ev-platform`)

Frontend Next.js 16.3 cho **Trang giới thiệu & Đặt cọc B2C VinFast EV (`/`)**, **Hệ thống Xác thực (`/login`, `/register`, `/forgot-password`)**, và **Dashboard Quản trị Đội xe (`/dashboard/*`)**.

## Công nghệ chính
- **Framework:** Next.js 16.3.0 (App Router), React 19.2.8
- **Ngôn ngữ & Style:** TypeScript 5 (`strict: true`), Tailwind CSS v4, `lucide-react`
- **Tính năng UI:**
  - Landing Page (`/`): Hỗ trợ Light/Dark Mode (`ThemeProvider`) và đa ngôn ngữ VI/EN (`LanguageProvider`).
  - Dashboard (`/dashboard/*`): Khóa cứng Dark Mode (`#1f1f1f`, borders `#333333`).

## Cấu trúc Thư mục
```text
VinFast-FE/
├── src/
│   ├── app/             # App Router pages (/, /login, /register, /forgot-password, /dashboard/*)
│   ├── components/      # desktop/, mobile/, auth/, dashboard/, providers/, common/, analytics/
│   ├── data/            # Mock data (mockDashboardData.ts, ...)
│   ├── domain/          # Legacy InMemory repositories & models (đang chuyển dần sang Lean Pattern)
│   ├── hooks/           # Custom React hooks
│   ├── lib/             # Tiện ích (utils.ts: cn, formatCurrency VND, formatDate)
│   └── types/           # TypeScript definitions
├── docs/SRS.md          # Đặc tả yêu cầu Frontend & Mermaid diagrams
├── .agents/skills/      # AI Agent skills cho Next.js & Fullstack QA
├── AGENTS.md / CLAUDE.md / GEMINI.md / MEMORY.md / CONTRIBUTING.md / LICENSE
```

## Cài đặt & Chạy Local
Yêu cầu: Node.js 20+, npm.

```powershell
npm install
npm run dev
```

- **Dev server:** `http://localhost:3000`
- **Kiểm tra TypeScript & Lint:**
  ```powershell
  npx tsc --noEmit
  npm run lint
  ```

## Tài liệu Tham khảo
- [Đặc tả Yêu cầu Phần mềm & Diagrams (docs/SRS.md)](docs/SRS.md)
- [Hướng dẫn Đóng góp (CONTRIBUTING.md)](CONTRIBUTING.md)
- [Quy chuẩn AI Agent (AGENTS.md)](AGENTS.md) & [CLAUDE.md](CLAUDE.md)
