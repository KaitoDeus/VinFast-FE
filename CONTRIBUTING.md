# Hướng dẫn Đóng góp - VinFast-FE

Cảm ơn bạn đã đóng góp cho `VinFast-FE` (`vinfast-ev-platform`).

## 1. Quy trình Git
- Branch chính: `main` (`https://github.com/KaitoDeus/VinFast-FE.git`).
- Sử dụng Conventional Commits (`feat(scope): ...`, `fix(scope): ...`, `docs(scope): ...`).

## 2. Quy chuẩn Code Frontend
- **Dark Mode Lock:** Toàn bộ `/dashboard/*` phải giữ Dark Mode (`#1f1f1f`, borders `#333333`), không thêm nút đổi theme ở `TopHeader`.
- **Lean Next.js Pattern:** Tuân thủ [CLAUDE.md](CLAUDE.md), đặt types trong `src/types/` và data/API client trong `src/data/` hoặc `src/lib/api/`; không tạo thêm boilerplate `src/domain/`.
- **TypeScript Strict:** Không dùng `any` tùy tiện, giữ `strict: true` sạch lỗi.

## 3. Kiểm thử trước khi Push
Bắt buộc chạy trước khi commit/push:
```powershell
npx tsc --noEmit
npm run lint
```

Khi thay đổi luồng trang hoặc tích hợp API mới, vui lòng cập nhật tương ứng [docs/SRS.md](docs/SRS.md) và [MEMORY.md](MEMORY.md).
