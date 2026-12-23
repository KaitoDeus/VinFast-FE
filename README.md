# VinFast-FE (`vinfast-fe`)

Frontend **Next.js `16.5.3` (App Router + Turbopack)** kết nối trực tiếp với `VinFast-BE`, gồm **34 routes**: Trang chủ đặt cọc B2C (`/`), Cổng Khách hàng công khai (`/portal`), Xác thực (`/login`, `/register`, `/forgot-password`), Thanh toán Sandbox (`/payments/sandbox-checkout`), và Dashboard Quản trị Đội xe & Bảo hành (`/dashboard/*`).

## Công nghệ chính
- **Framework:** Next.js `16.5.3` (App Router, Turbopack), React `19.2.8`
- **Ngôn ngữ & Style:** TypeScript `5` (`strict: true`), Tailwind CSS `v4`, `lucide-react` `1.31.0`
- **Realtime & Maps:** `@stomp/stompjs` `7.5.0` (GPS telemetry & chat), `leaflet` `1.9.4` (đa marker đội xe + trạm sạc V-GREEN + polyline trail + Demo Simulator)
- **QA & Security:** Playwright `1.66.1` E2E (`9` test specs incl. Mobile `375×812` & `@axe-core/playwright`), **Vitest `5.1.2`** unit tests, **PWA (`manifest.webmanifest` + `sw.js`)**, standalone `Dockerfile`, GitHub Actions CI/CD (`.github/workflows/{ci,cd}.yml`), **`0` ESLint warnings**, **`0` `npm audit` vulnerabilities**
- **Theme & i18n:** **Dual Light/Dark Theme** trên toàn bộ `/` và `/dashboard/*` (WCAG AA `>=4.5:1`, font floor `11px`, CTA `#be123c`), song ngữ **VI / EN** (`LanguageProvider`)

## Tính năng Nổi bật
- **Trang chủ B2C (`/`)**: Đặt cọc xe máy/ô tô điện kết nối `POST /api/v1/preorders`, `PreorderSuccessModal`, LCP **`108 ms`**.
- **Cổng Khách hàng (`/portal`)**: Tra cứu bảo hành theo VIN, tra cứu đơn đặt cọc và tự đặt lịch bảo dưỡng công khai.
- **Xác thực chuẩn hóa**: `/login`, `/register`, `/forgot-password` (OTP 6 số qua Mailpit); `/auth/*` tự redirect về route chuẩn.
- **Dashboard Đa Vai trò (Strict 5-role RBAC)**:
  - Tổng quan KPI VNĐ, biểu đồ, `NotificationBell` & `GlobalSearch` (`Ctrl+K`)
  - Đặt xe (`bookings` + Sửa/Xóa), Đơn đặt cọc (`preorders` + `→ Booking`), Kho xe đa hãng (`/units`, `/units/[id]` với 6 ảnh thật `/cars/*.jpg`)
  - Tài chính (`/financials/payments` có VNPay/MoMo/Stripe checkout + Sandbox + bảng giao dịch; `/financials/expenses`)
  - Bảo hành (`/warranty/claims`, `/campaigns`, `/inventory`, `/policies`) — **0 `window.alert`/`confirm`/`prompt`** (toàn bộ dùng `ConfirmModal` & `PromptModal` Dual Theme)
  - Báo cáo (`/dashboard/reports` xuất 5 file CSV UTF-8 BOM + In/PDF), Hồ sơ & Đổi mật khẩu (`/dashboard/settings`)
  - Bản đồ GPS Leaflet (`/dashboard/tracking` với STOMP + Polyline trail + nút **Giả lập xe chạy**), Tin nhắn (`/dashboard/messages` full-height)
  - Quản trị (`/admin/users`, `/admin/audit-logs`, `/admin/ai-insights`)

## Tài khoản Seed Mặc định (Local Demo)
| Username | Password | Role | Ghi chú |
| :--- | :--- | :--- | :--- |
| `admin` | `password123` | `ADMIN` | Toàn quyền hệ thống |
| `evmstaff` | `password123` | `EVM_STAFF` | Hãng — duyệt claim, phụ tùng, chiến dịch |
| `scstaff` | `password123` | `SC_STAFF` | Trung tâm dịch vụ `SC-HANOI-01` |
| `sctech` | `password123` | `SC_TECHNICIAN` | Kỹ thuật viên `SC-HANOI-01` |
| `client_qa_rbac` | `Password@123` | `CLIENT` | Khách hàng (tạo khi QA RBAC) |

## Cài đặt & Chạy Local
```powershell
npm install
npm run dev          # http://localhost:3000

# Kiểm tra TypeScript, Lint, Production Build & Playwright E2E
npx tsc --noEmit
npm run lint
npm test
npm run build
npx playwright test --workers=1
npm run start:standalone   # Chạy bản standalone sau khi build (Dockerfile dùng mặc định)
```

## Tài liệu Tham khảo
- [Đặc tả Yêu cầu Phần mềm (`docs/SRS.md`)](docs/SRS.md)
- [Design System Dual Theme (`docs/DESIGN_SYSTEM.md`)](docs/DESIGN_SYSTEM.md)
- [Lộ trình & Tiến độ (`ROADMAP.md`)](ROADMAP.md) · [Changelog (`CHANGELOG.md`)](CHANGELOG.md)
- [Hướng dẫn Đóng góp (`CONTRIBUTING.md`)](CONTRIBUTING.md) · [Quy chuẩn AI Agent (`AGENTS.md`)](AGENTS.md)
