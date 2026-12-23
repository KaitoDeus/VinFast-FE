# Roadmap Phát triển MVP — VinFast-FE

**Ngày bắt đầu:** `2026-12-23`  
**Ngày hoàn thành MVP v1.0:** `2026-12-24` *(tăng tốc hoàn tất toàn bộ 4 giai đoạn)*  
**Repository:** `VinFast-FE` (`vinfast-fe`)

---

## Bảng Tiến độ Tổng quan

| Giai đoạn | Phạm vi | Trạng thái | Tỷ lệ |
| :--- | :--- | :--- | :--- |
| Giai đoạn 1: Nền tảng, Design System & Dual Theme | Next.js `16.5.3`, Dual Theme, WCAG AA, Typed API client | **Hoàn tất** | 100% |
| Giai đoạn 2: Auth, Landing PreOrder & Fleet CRUD | `/login`, `/register`, `/forgot-password`, Bookings/Units/Clients/Drivers | **Hoàn tất** | 100% |
| Giai đoạn 3: Financials, Payments, Portal, WS & Warranty | VNPay/MoMo/Stripe, `/portal`, Leaflet + STOMP, Warranty, Reports, Settings | **Hoàn tất** | 100% |
| Giai đoạn 4: RBAC, Zero-Alert Modals, CI & E2E Tests | Strict 5-role RBAC, `ConfirmModal`/`PromptModal`, `ci.yml`, 7 Playwright specs | **Hoàn tất** | 100% |

---

## Checklist Chi tiết Đã Hoàn Thành

### Giai đoạn 1: Nền tảng, Design System & Dual Theme
- [x] Nâng cấp **Next.js `16.5.3`** (Turbopack, **34 routes**, **`0` `npm audit` vulnerabilities**).
- [x] Xây dựng `src/lib/api/` (JWT Bearer + expiry guard + `ApiResponse<T>`) và `src/lib/format.ts` (`formatVND`, `resolveCarImage`).
- [x] Áp dụng **Dual Light/Dark Theme** trên cả `/` và `/dashboard/*`, sửa 64 findings Impeccable (WCAG AA `4.5:1`, `11px` floor, `#be123c`).
- [x] Xóa sạch `src/domain/`, `ServiceContainer.ts`, `mockDashboardData.ts` và 8 widget thừa.

### Giai đoạn 2: Auth, Landing PreOrder & Fleet CRUD
- [x] Nối `/login`, `/register`, `/forgot-password` (OTP 6 số) với `VinFast-BE`, chuẩn hóa redirect từ `/auth/*`, thêm nút về trang chủ ở `/login`, thêm `<title>` metadata cho từng route auth.
- [x] Nối form đặt cọc `/` với `POST /api/v1/preorders` + `PreorderSuccessModal`, Landing LCP **`108 ms`**.
- [x] Hoàn thiện CRUD thật cho `/bookings` (Sửa/Xóa), `/units` & `/units/[id]` (6 ảnh thật `/cars/*.jpg`, `aspect-[16/9]`), `/clients`, `/drivers`, `/calendar` (`Appointments` tab).
- [x] Thêm `NotificationBell`, `GlobalSearch` (`Ctrl+K`), và dynamic `document.title` trong `TopHeader`.

### Giai đoạn 3: Financials, Payments, Portal, Realtime & Warranty
- [x] `/dashboard/preorders` (duyệt đơn & nút `→ Booking`), `/dashboard/reports` (5 file CSV UTF-8 BOM + In/PDF), `/dashboard/settings` (avatar, hồ sơ, đổi mật khẩu).
- [x] `/dashboard/financials/payments` (VNPay / MoMo / Stripe checkout, bảng lịch sử giao dịch, Edit/Delete) + `/payments/sandbox-checkout` + `/financials/expenses` (Edit/Delete).
- [x] Cổng khách hàng công khai `/portal` (tra cứu VIN, tra cứu đặt cọc, đặt lịch bảo dưỡng).
- [x] Nâng cấp `/dashboard/tracking` lên **Leaflet (`LiveFleetMap`)** với đa marker xe, trạm sạc V-GREEN, polyline trail, nút **Giả lập xe chạy** và STOMP `/topic/telemetry/fleet`.
- [x] Tối ưu `/dashboard/messages` full-height, bỏ footer trong chat, realtime STOMP.
- [x] Hoàn thiện `/dashboard/warranty/{claims,campaigns,inventory,policies}` với `PromptModal` thay `window.prompt`.

### Giai đoạn 4: RBAC, Accessibility, CI & E2E Testing
- [x] Thay thế toàn bộ `window.alert`, `window.confirm`, `window.prompt` bằng `ConfirmModal` & `PromptModal`.
- [x] Khóa RBAC 1-1 cho cả 5 vai trò (`ADMIN`, `EVM_STAFF`, `SC_STAFF`, `SC_TECHNICIAN`, `CLIENT`) — `0` sidebar leak, `0` passive `401/403/500`.
- [x] Tạo GitHub Actions `.github/workflows/ci.yml` và **7 file Playwright E2E** (`auth-dashboard`, `landing-lcp`, `portal-features`, `stomp-realtime`, `warranty-admin`, `rbac-roles`, `crud-workflows`).
- [x] Cập nhật toàn bộ tài liệu (`README.md`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `MEMORY.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `docs/*`).

## Lộ trình Sau MVP (Production Hardening)
- [ ] Gắn Merchant Key / redirect URL thật của VNPay, MoMo, Stripe khi deploy HTTPS.
- [ ] Nhận luồng GPS telemetry MQTT/IoT trực tiếp từ thiết bị trên xe.
- [ ] Tùy chọn bổ sung Web Push notifications & PWA manifest.
