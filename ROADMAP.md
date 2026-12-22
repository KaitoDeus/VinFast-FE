# Roadmap Phát triển MVP 2 Tháng — VinFast-FE (`vinfast-ev-platform`)

**Mục tiêu:** Chuyển đổi `VinFast-FE` từ giao diện chạy mock data sang ứng dụng **MVP v1.0** kết nối hoàn chỉnh với `VinFast-BE`, giao diện đồng bộ Dark Mode / VinFast branding và có kiểm thử E2E trong vòng **8 tuần**.

---

## Tổng quan Tiến độ 8 Tuần

```mermaid
flowchart LR
    W1["Tuần 1-2: Chuẩn bị & API Spec"] --> W3["Tuần 3: API Client & Auth"]
    W3 --> W4["Tuần 4: Lean Cleanup & Fleet UI"]
    W4 --> W5["Tuần 5: Financials & Realtime WS"]
    W5 --> W6["Tuần 6: Warranty UI & Polish"]
    W6 --> W7["Tuần 7: E2E Testing & Perf"]
    W7 --> W8["Tuần 8: Docker & UAT MVP"]
```

---

## Chi tiết theo Giai đoạn

### Giai đoạn 1 (Tuần 1–2): Đồng bộ Hợp đồng API & Chuẩn bị Môi trường
- [ ] Cài đặt dependencies (`npm install`), xác nhận `npx tsc --noEmit`, `npm run lint`, `npm run build` chạy sạch.
- [ ] Cấu hình `.env.local` với `NEXT_PUBLIC_API_URL` và `NEXT_PUBLIC_WS_URL` trỏ tới `VinFast-BE`.
- [ ] Đối chiếu toàn bộ TypeScript interfaces trong `src/types/` với DTO & `ApiResponse<T>` từ `VinFast-BE/docs/SRS.md`.

---

### Giai đoạn 2 (Tuần 3–4): Kết nối Lõi Auth, Pre-order & Fleet Dashboard

#### Tuần 3 — Typed API Client & Authentication
- [ ] Xây dựng `src/lib/api/client.ts` (fetch wrapper, tự gắn `Authorization: Bearer <token>`, xử lý `401`/refresh token, unwrap `ApiResponse<T>`).
- [ ] Thay thế `setTimeout` mocks trong `SignInForm`, `SignUpForm`, `ResetPasswordForm` bằng `/api/v1/auth/*`.
- [ ] Bổ sung route guard / middleware bảo vệ `/dashboard/*` và điều hướng theo `UserRole`.
- [ ] Nối form đặt cọc ở Landing Page (`/` — `ContactSection`) với `POST /api/v1/preorders`.

#### Tuần 4 — Dọn Kiến trúc & Nối CRUD Đội xe
- [ ] Loại bỏ dần `src/domain/` và `src/infrastructure/di/ServiceContainer.ts` dư thừa theo đúng `CLAUDE.md` (Lean Next.js Pattern).
- [ ] Chuẩn hóa dữ liệu sang hệ sinh thái xe điện VinFast và tiền tệ VND (loại bỏ USD `$8,450` và xe ngoài VinFast trong `mockDashboardData.ts`, `MetricCards.tsx`).
- [ ] Kết nối API thật cho `/dashboard` (overview), `/dashboard/bookings`, `/dashboard/units`, `/dashboard/units/[id]`, `/dashboard/clients`, `/dashboard/drivers`.

---

### Giai đoạn 3 (Tuần 5–6): Realtime, Tài chính & Giao diện Warranty

#### Tuần 5 — Financials, Calendar & WebSocket STOMP
- [ ] Kết nối `/dashboard/financials/payments` và `/expenses` với `/api/v1/invoices`, `/api/v1/expenses`, `/api/v1/financials/overview`.
- [ ] Kết nối `/dashboard/calendar` với `/api/v1/calendar/events`.
- [ ] Tích hợp STOMP WebSocket client (`/ws`) cho `/dashboard/tracking` (cập nhật vị trí GPS & trạm sạc realtime) và `/dashboard/messages` (chat realtime).

#### Tuần 6 — Mở rộng UI Warranty & Tinh chỉnh UI/UX
- [ ] Xây dựng các màn hình quản lý bảo hành (`/dashboard/warranty/claims`, `/campaigns`, `/inventory`) cho `SC_STAFF`, `EVM_STAFF`, `SC_TECHNICIAN`.
- [ ] Sử dụng skill `unslop` và `impeccable` để rà soát toàn bộ UI: giữ vững khóa Dark Mode (`#1f1f1f`, borders `#333333`) cho `/dashboard/*` và tối ưu responsive Desktop/Mobile cho `/`.

---

### Giai đoạn 4 (Tuần 7–8): Kiểm thử E2E, Tối ưu & Ra mắt MVP

#### Tuần 7 — Playwright E2E & Core Web Vitals
- [ ] Viết bộ test E2E (`webapp-testing`) cho các luồng trọng yếu: Pre-order → Đăng nhập → Tạo Booking → Xử lý Warranty Claim.
- [ ] Kiểm tra `npx tsc --noEmit`, `npm run lint`, `npm run build` và tối ưu ảnh/bundle (`vercel-react-best-practices`).

#### Tuần 8 — Đóng gói Docker, Staging & UAT
- [ ] Tạo `Dockerfile` (Next.js standalone output) chạy cùng `VinFast-BE` qua `docker-compose`.
- [ ] Nghiệm thu toàn bộ tính năng theo [docs/SRS.md](docs/SRS.md) và phát hành **MVP v1.0**.
