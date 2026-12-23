# Tài liệu Đặc tả Yêu cầu Phần mềm (SRS) — VinFast-FE

**Phiên bản:** 1.0.0 (MVP Verified)  
**Ngày cập nhật:** 2026-12-24  
**Repository:** [VinFast-FE](https://github.com/KaitoDeus/VinFast-FE)

---

## 1. Giới thiệu & Kiến trúc
`VinFast-FE` là ứng dụng **Next.js `16.5.3` (App Router + Turbopack, 34 routes)** tích hợp trực tiếp với `VinFast-BE` qua REST (`/api/v1/**`, JWT Bearer) và STOMP WebSocket (`/ws`).

```mermaid
flowchart TB
    subgraph Public["Public Routes"]
        LP["/ (Landing B2C, LCP 108ms)"]
        PORTAL["/portal (VIN & PreOrder Lookup, Booking)"]
        PAY_SB["/payments/sandbox-checkout"]
        AUTH["/login, /register, /forgot-password (/auth/* redirect)"]
    end

    subgraph Dash["/dashboard/* (Dual Light/Dark + 5-Role RBAC)"]
        CORE["Overview, Bookings, PreOrders, Units, Calendar, Clients, Drivers"]
        FIN["Financials: Payments (VNPay/MoMo/Stripe), Expenses, Reports (CSV/PDF)"]
        WARR["Warranty: Claims, Campaigns, Inventory, Policies"]
        OPS["Tracking (Leaflet + STOMP + Simulator), Messages (Full-height), Settings"]
        ADM["Admin: Users, Audit Logs, AI Insights"]
    end

    Public --> API["src/lib/api (JWT + ApiResponse) & stomp.ts"]
    Dash --> API
    API <-->|"REST & STOMP"| BE["VinFast-BE (Java 25 + Spring Boot 3.5.5)"]
```

## 2. Yêu cầu Chức năng (Đã triển khai 100%)
| Mã FR | Route | Mô tả |
| :--- | :--- | :--- |
| **FR-FE01** | `/` | Landing page Dual Theme + VI/EN, cấu hình màu xe, đặt cọc `POST /api/v1/preorders`, `PreorderSuccessModal`. |
| **FR-FE02** | `/portal` | Tra cứu bảo hành theo VIN, tra cứu đặt cọc và tự đặt lịch bảo dưỡng công khai. |
| **FR-FE03** | `/login`, `/register`, `/forgot-password` | Xác thực JWT + OTP 6 số (Mailpit), nút về trang chủ, metadata `<title>` riêng, `/auth/*` tự redirect. |
| **FR-FE04** | `/dashboard` | KPI VNĐ, biểu đồ, `NotificationBell`, `GlobalSearch` (`Ctrl+K`), dynamic `document.title`. |
| **FR-FE05** | `/dashboard/bookings`, `/preorders` | CRUD Bookings (Sửa/Xóa + `ConfirmModal`), duyệt PreOrders và chuyển đổi nhanh `→ Booking`. |
| **FR-FE06** | `/dashboard/units`, `/units/[id]` | Đội xe đa hãng (`VinFast`, `Tesla`, `Hyundai`), 6 ảnh thật `/cars/*.jpg`, khung hero `aspect-[16/9]`. |
| **FR-FE07** | `/dashboard/calendar`, `/clients`, `/drivers` | Lịch tổng hợp DB-backed (`Appointments` tab), CRUD khách hàng & tài xế. |
| **FR-FE08** | `/dashboard/financials/*`, `/reports` | Hóa đơn VNĐ + nút VNPay/MoMo/Stripe + `/payments/sandbox-checkout`, Chi phí, xuất 5 file CSV UTF-8 BOM + In/PDF. |
| **FR-FE09** | `/dashboard/warranty/*` | Claims (tạo/gửi/duyệt/từ chối bằng `PromptModal`/phân công KTV/đính kèm), Campaigns, Inventory (ship bằng `PromptModal`), Policies. |
| **FR-FE10** | `/dashboard/tracking`, `/messages`, `/settings` | Bản đồ **Leaflet** đa xe + trạm V-GREEN + polyline trail + **Giả lập xe chạy** (STOMP); Chat full-height không footer; Hồ sơ & đổi mật khẩu. |
| **FR-FE11** | `/dashboard/admin/*` | Quản trị người dùng, Audit Logs và AI Insights (chỉ `ADMIN` / `SUPER_ADMIN`). |

## 3. Yêu cầu Phi chức năng (Verified)
- **Dual Theme & Accessibility:** Light (`#f4f6f9`) + Dark (`#1f1f1f`), WCAG AA `>=4.5:1`, font floor `11px`, CTA `#be123c`, `ConfirmModal`/`PromptModal` (không còn `alert`/`confirm`/`prompt`).
- **RBAC:** `ADMIN`, `EVM_STAFF`, `SC_STAFF`, `SC_TECHNICIAN`, `CLIENT` (`0` sidebar leaks, `0` passive `401/403/500`).
- **Security & Perf:** `0` `npm audit` vulnerabilities, Landing LCP `108 ms`, `npx tsc --noEmit` + `npm run lint` + `npm run build` (34/34 routes) + Playwright E2E (7 specs).
