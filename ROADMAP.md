# Roadmap Phát triển MVP 2 Tháng (56 Ngày) — VinFast-FE

**Ngày bắt đầu:** `2026-12-23` (Ngày 1)  
**Ngày hoàn thành mục tiêu (MVP v1.0):** `2027-02-16` (Ngày 56)  
**Repository:** `VinFast-FE` (`vinfast-fe`)

---

## Bảng Tiến độ Tổng quan

| Giai đoạn | Thời gian | Trạng thái | Tỷ lệ |
| :--- | :--- | :--- | :--- |
| Giai đoạn 1: Chuẩn bị Môi trường & API Spec | Ngày 1 – Ngày 14 (`2026-12-23` → `2027-01-05`) | Đang thực hiện | 3/14 ngày |
| Giai đoạn 2: Typed API Client, Auth & Fleet CRUD | Ngày 15 – Ngày 28 (`2027-01-06` → `2027-01-19`) | Chưa bắt đầu | 0/14 ngày |
| Giai đoạn 3: Financials, Realtime WS & Warranty UI | Ngày 29 – Ngày 42 (`2027-01-20` → `2027-02-02`) | Chưa bắt đầu | 0/14 ngày |
| Giai đoạn 4: E2E Testing, Performance & MVP Release | Ngày 43 – Ngày 56 (`2027-02-03` → `2027-02-16`) | Chưa bắt đầu | 0/14 ngày |

---

## Mẫu Báo cáo Tiến độ Hàng ngày (Daily Report Template)

> Copy mẫu dưới đây để chốt báo cáo cuối mỗi ngày làm việc:

```markdown
### Báo cáo Ngày <X> (<YYYY-MM-DD>) - VinFast-FE
- **Đã hoàn thành:**
  - ...
- **Đang thực hiện / Dở dang:**
  - ...
- **Vướng mắc (Blockers):** Không / ...
- **Kiểm tra (`npx tsc --noEmit`, `npm run lint`):** Pass / Fail (<chi tiết>)
- **Git Push (`origin/main`):** Commit `<hash>`
```

---

## Giai đoạn 1: Chuẩn bị Môi trường & API Spec (Ngày 1 – Ngày 14)

### Tuần 1 (`2026-12-23` → `2026-12-29`)
- **Ngày 1 (`2026-12-23`):**
  - [x] Khảo sát codebase FE, lập `docs/SRS.md`, cài skills (`unslop`, `impeccable`, `vercel-react-best-practices`, `tailwind-design-system`, `webapp-testing`), GitHub Actions Bots và xóa tên cũ.
- **Ngày 2 (`2026-12-24`):**
  - [x] Chạy `npm install`, kiểm tra `npx tsc --noEmit`, `npm run lint`, `npm run build` đạt trạng thái xanh 100% (đã ignore `.agents/**` trong `eslint.config.mjs` và sửa 2 lỗi lint trong `payments/page.tsx`, `SignInForm.tsx`).
- **Ngày 3 (`2026-12-25`):**
  - [x] Tạo `.env.example` và `.env.local` với `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_WS_URL`.
- **Ngày 4 (`2026-12-26`):**
  - [ ] Rà soát toàn bộ `src/types/` và đối chiếu từng field với DTO của `VinFast-BE`.
- **Ngày 5 (`2026-12-27`):**
  - [ ] Chuẩn hóa dữ liệu xe trong `src/data/mockDashboardData.ts` và `MetricCards.tsx` (xóa USD `$8,450` và xe ngoài VinFast, dùng hoàn toàn xe VinFast & VND).
- **Ngày 6 (`2026-12-28`):**
  - [ ] Thiết kế cấu trúc `src/lib/api/` (`client.ts`, `auth.ts`, `errors.ts`) và kiểu `ApiResponse<T>` / `ApiPagination`.
- **Ngày 7 (`2026-12-29`) — Review Tuần 1:**
  - [ ] Kiểm tra `npx tsc --noEmit` + `npm run lint`, chốt báo cáo Tuần 1.

### Tuần 2 (`2026-12-30` → `2027-01-05`)
- **Ngày 8 (`2026-12-30`):**
  - [ ] Cài đặt `src/lib/api/client.ts` hỗ trợ `fetch` wrapper, tự động gắn `Authorization: Bearer` và unwrap `ApiResponse<T>`.
- **Ngày 9 (`2026-12-31`):**
  - [ ] Bổ sung cơ chế tự động gọi `/api/v1/auth/refresh` khi gặp HTTP `401` và lưu session an toàn.
- **Ngày 10 (`2027-01-01`):**
  - [ ] Tạo Auth Context / Provider (`src/components/providers/auth-provider.tsx`) quản lý user hiện tại (`/api/v1/auth/me`) và `UserRole`.
- **Ngày 11 (`2027-01-02`):**
  - [ ] Thêm route protection cho `/dashboard/*` (chuyển hướng `/login` nếu chưa đăng nhập).
- **Ngày 12 (`2027-01-03`):**
  - [ ] Chuẩn bị các component Loading Skeleton, Error Banner và Toast Notification dùng chung cho toàn Dashboard Dark Mode (`#1f1f1f`).
- **Ngày 13 (`2027-01-04`):**
  - [ ] Kiểm tra đồng bộ `LanguageProvider` (`vi`/`en`) cho các thông báo lỗi API mới.
- **Ngày 14 (`2027-01-05`) — Review Tuần 2:**
  - [ ] Chạy `npx tsc --noEmit`, `npm run lint`, `npm run build`, chốt Giai đoạn 1.

---

## Giai đoạn 2: Typed API Client, Auth & Fleet CRUD (Ngày 15 – Ngày 28)

### Tuần 3 (`2027-01-06` → `2027-01-12`)
- **Ngày 15 (`2027-01-06`):**
  - [ ] Nối `SignInForm` (`/login`) với `POST /api/v1/auth/login` (bỏ `setTimeout` mock).
- **Ngày 16 (`2027-01-07`):**
  - [ ] Nối `SignUpForm` (`/register`) với `POST /api/v1/auth/register`.
- **Ngày 17 (`2027-01-08`):**
  - [ ] Nối `ResetPasswordForm` (`/forgot-password`) với `POST /api/v1/auth/forgot-password` & `/reset-password`.
- **Ngày 18 (`2027-01-09`):**
  - [ ] Nối `ContactSection` (Landing Page `/`) với `POST /api/v1/preorders` và hiển thị `PreorderSuccessModal` theo kết quả thật.
- **Ngày 19 (`2027-01-10`):**
  - [ ] Cập nhật `TopHeader.tsx` và `Sidebar.tsx` hiển thị tên/role người dùng thật và nút Đăng xuất (`POST /api/v1/auth/logout`).
- **Ngày 20 (`2027-01-11`):**
  - [ ] Ẩn/hiện menu Sidebar theo `UserRole` (`ADMIN`, `FLEET_MANAGER`, `DISPATCHER`, `SC_STAFF`, `EVM_STAFF`, `SC_TECHNICIAN`).
- **Ngày 21 (`2027-01-12`) — Review Tuần 3:**
  - [ ] Kiểm thử toàn bộ luồng Auth + Pre-order với `VinFast-BE`, chốt báo cáo Tuần 3.

### Tuần 4 (`2027-01-13` → `2027-01-19`)
- **Ngày 22 (`2027-01-13`):**
  - [ ] Nối `/dashboard` (Overview: `MetricCards`, `EarningsChart`, `RentStatusChart`, `BookingsBarChart`, `CarAvailabilityWidget`) với `/api/v1/dashboard` & `/api/v1/reports/*`.
- **Ngày 23 (`2027-01-14`):**
  - [ ] Nối `/dashboard/bookings` (`FullBookingsTable`, `AddBookingModal`, đổi trạng thái) với `/api/v1/bookings`.
- **Ngày 24 (`2027-01-15`):**
  - [ ] Nối `/dashboard/units` và `/dashboard/units/[id]` với `/api/v1/vehicles`.
- **Ngày 25 (`2027-01-16`):**
  - [ ] Nối `/dashboard/clients` (`ClientsTable`, `AddClientModal`) với `/api/v1/clients`.
- **Ngày 26 (`2027-01-17`):**
  - [ ] Nối `/dashboard/drivers` (`DriverDetailsPanel`, `AddDriverModal`, `DriverDutyStatus`) với `/api/v1/drivers`.
- **Ngày 27 (`2027-01-18`):**
  - [ ] Loại bỏ dần `src/domain/` và `src/infrastructure/di/ServiceContainer.ts` sau khi các trang trên đã chuyển sang `src/lib/api/`.
- **Ngày 28 (`2027-01-19`) — Review Tuần 4:**
  - [ ] Chạy `npx tsc --noEmit`, `npm run lint`, kiểm tra không còn `alert()`/`confirm()` trong các trang Fleet CRUD, chốt Giai đoạn 2.

---

## Giai đoạn 3: Financials, Realtime WS & Warranty UI (Ngày 29 – Ngày 42)

### Tuần 5 (`2027-01-20` → `2027-01-26`)
- **Ngày 29 (`2027-01-20`):**
  - [ ] Nối `/dashboard/financials/payments` với `/api/v1/invoices` (xem, tạo hóa đơn, xác nhận thanh toán `PATCH /{id}/pay`).
- **Ngày 30 (`2027-01-21`):**
  - [ ] Nối `/dashboard/financials/expenses` với `/api/v1/expenses` và tổng quan `/api/v1/financials/overview`.
- **Ngày 31 (`2027-01-22`):**
  - [ ] Nối `/dashboard/calendar` (`CalendarGrid`, `ScheduleDetailPanel`) với `/api/v1/calendar/events`.
- **Ngày 32 (`2027-01-23`):**
  - [ ] Cài đặt STOMP WebSocket client (`@stomp/stompjs`) trong `src/lib/ws/`.
- **Ngày 33 (`2027-01-24`):**
  - [ ] Nối `/dashboard/tracking` với `/api/v1/tracking/vehicles`, `/charging-stations` và subscribe `/topic/telemetry/fleet`.
- **Ngày 34 (`2027-01-25`):**
  - [ ] Nối `/dashboard/messages` với `/api/v1/messages/*` và gửi/nhận tin nhắn realtime qua STOMP.
- **Ngày 35 (`2027-01-26`) — Review Tuần 5:**
  - [ ] Kiểm thử realtime GPS & Chat giữa 2 trình duyệt, chốt báo cáo Tuần 5.

### Tuần 6 (`2027-01-27` → `2027-02-02`)
- **Ngày 36 (`2027-01-27`):**
  - [ ] Thiết kế và dựng trang `/dashboard/warranty/claims` (danh sách & lọc trạng thái `WarrantyClaim`).
- **Ngày 37 (`2027-01-28`):**
  - [ ] Dựng modal/drawer tạo mới, submit, approve/reject, assign kỹ thuật viên và upload ảnh chứng từ `ClaimAttachment`.
- **Ngày 38 (`2027-01-29`):**
  - [ ] Dựng trang `/dashboard/warranty/campaigns` (quản lý chiến dịch dịch vụ/triệu hồi `/api/v1/evm/campaigns`).
- **Ngày 39 (`2027-01-30`):**
  - [ ] Dựng trang `/dashboard/warranty/inventory` (danh mục phụ tùng & tồn kho `/api/v1/evm/parts`, `/api/v1/sc/inventory`).
- **Ngày 40 (`2027-01-31`):**
  - [ ] Dùng skill `unslop` và `impeccable` kiểm tra toàn bộ Dashboard giữ khóa Dark Mode (`#1f1f1f`, borders `#333333`).
- **Ngày 41 (`2027-02-01`):**
  - [ ] Dùng `unslop` kiểm tra responsive Desktop (`lg:flex`) & Mobile (`lg:hidden`) cho Landing Page `/`.
- **Ngày 42 (`2027-02-02`) — Review Tuần 6:**
  - [ ] Chạy `npx tsc --noEmit` & `npm run lint`, kiểm tra đủ luồng Warranty UI, chốt Giai đoạn 3.

---

## Giai đoạn 4: E2E Testing, Performance & MVP Release (Ngày 43 – Ngày 56)

### Tuần 7 (`2027-02-03` → `2027-02-09`)
- **Ngày 43 (`2027-02-03`):**
  - [ ] Cài đặt Playwright và viết E2E test cho luồng Landing Page (`/`) + `PreOrder`.
- **Ngày 44 (`2027-02-04`):**
  - [ ] Viết E2E test cho luồng Auth (`/login`, `/register`, `/forgot-password`) và phân quyền Dashboard.
- **Ngày 45 (`2027-02-05`):**
  - [ ] Viết E2E test cho luồng Fleet CRUD (`/bookings`, `/units`, `/clients`, `/drivers`).
- **Ngày 46 (`2027-02-06`):**
  - [ ] Viết E2E test cho luồng Warranty Claim (`/dashboard/warranty/claims`).
- **Ngày 47 (`2027-02-07`):**
  - [ ] Tối ưu Core Web Vitals (LCP, CLS, bundle size, dynamic import biểu đồ) theo skill `vercel-react-best-practices`.
- **Ngày 48 (`2027-02-08`):**
  - [ ] Kiểm tra Accessibility (a11y) và dọn toàn bộ unused components/files cũ.
- **Ngày 49 (`2027-02-09`) — Review Tuần 7:**
  - [ ] Chạy toàn bộ Playwright E2E + `npm run build`, chốt báo cáo Tuần 7.

### Tuần 8 (`2027-02-10` → `2027-02-16`)
- **Ngày 50 (`2027-02-10`):**
  - [ ] Cấu hình `output: "standalone"` trong `next.config.ts` và viết `Dockerfile` cho `VinFast-FE`.
- **Ngày 51 (`2027-02-11`):**
  - [ ] Kiểm thử chạy `VinFast-FE` + `VinFast-BE` + PostgreSQL trong `docker-compose`.
- **Ngày 52 (`2027-02-12`):**
  - [ ] Cập nhật GitHub Actions CI (`pr-bot.yml`) kiểm tra thêm `npm run build`.
- **Ngày 53 (`2027-02-13`):**
  - [ ] Deploy thử nghiệm Staging và kiểm tra toàn bộ kết nối HTTPS + WebSocket.
- **Ngày 54 (`2027-02-14`):**
  - [ ] Thực hiện UAT End-to-End và sửa toàn bộ bug P0/P1.
- **Ngày 55 (`2027-02-15`):**
  - [ ] Freeze code, rà soát lại `README.md`, `MEMORY.md`, `docs/SRS.md`.
- **Ngày 56 (`2027-02-16`) — Release MVP v1.0:**
  - [ ] Tag release `v1.0.0`, chốt báo cáo tổng kết MVP 56 ngày.
