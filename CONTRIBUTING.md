# Hướng dẫn Đóng góp - VinFast-FE

Cảm ơn bạn đã đóng góp cho `VinFast-FE` (`vinfast-fe`).

## 1. Quy trình Git
- Branch chính: `main` (`https://github.com/KaitoDeus/VinFast-FE.git`).
- Commit độc lập với `VinFast-BE` theo Conventional Commits (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`).

## 2. Quy chuẩn Code Frontend
- **Dual Theme & Accessibility:** Hỗ trợ cả **Dark Mode (`#1f1f1f`)** và **Light Mode (`#f4f6f9`)** trên `/` và `/dashboard/*`. Đảm bảo độ tương phản WCAG AA `>=4.5:1` và font chức năng `>=11px`.
- **Modals:** Dùng `ConfirmModal` / `PromptModal` trong `src/components/dashboard/common/`, không dùng `window.alert`/`confirm`/`prompt`.
- **Data & API Layer:** Tập trung REST trong `src/lib/api/` (JWT Bearer + `ApiResponse<T>`) và STOMP trong `src/lib/api/stomp.ts`. Không tạo lại `src/domain/` hay `mockDashboardData.ts`.
- **RBAC:** Mọi link menu và nút hành động phải đồng bộ 1-1 với quyền của `VinFast-BE` (`0` lỗi `401/403/500` thụ động).
- **TypeScript Strict:** Tránh `any`, giữ `strict: true` sạch lỗi.

## 3. Kiểm thử trước khi Push
CI (`.github/workflows/ci.yml`) kiểm tra TypeScript, Lint, Build và E2E. Chạy local trước khi push:
```powershell
npx tsc --noEmit
npm run lint
npm run build
npx playwright test --workers=1
```

Khi thay đổi route hoặc luồng UI, vui lòng cập nhật tương ứng [docs/SRS.md](docs/SRS.md), [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md), và [MEMORY.md](MEMORY.md).
