# Tài liệu Đặc tả Yêu cầu Phần mềm (SRS) — VinFast-FE
## Nền tảng Giao diện VinFast EV & Dashboard Vận hành Đội xe (`vinfast-ev-platform`)

**Phiên bản:** 1.0.0  
**Ngày cập nhật:** 2026-12-23  
**Vai trò biên soạn:** Senior Business Analyst  
**Phạm vi:** Repository [VinFast-FE](https://github.com/KaitoDeus/VinFast-FE)

---

## 1. Giới thiệu & Bối cảnh Hệ thống

### 1.1 Mục đích
Tài liệu đặc tả yêu cầu phần mềm cho Frontend `VinFast-FE` theo hướng **As-Is (Hiện trạng code)** và **To-Be (Kết nối VinFast-BE & Mở rộng phân hệ Warranty)**. Ứng dụng hiện phục vụ:
1. **B2C Landing Page (`/`):** Giới thiệu xe điện VinFast (Klara), cấu hình màu sắc, thông số kỹ thuật, FAQ, blog và form đặt cọc (`PreOrder`).
2. **Xác thực (`/login`, `/register`, `/forgot-password`):** Luồng đăng nhập, đăng ký và khôi phục mật khẩu bằng OTP 6 chữ số.
3. **Fleet Management Dashboard (`/dashboard/*`):** Quản trị vận hành đội xe, đặt xe, lịch trình, khách hàng, tài xế, tài chính, GPS tracking và chat.

---

## 2. Kiến trúc & Luồng Người dùng (Diagrams)

### 2.1 Sơ đồ Kiến trúc Frontend & Tích hợp

```mermaid
flowchart TB
    subgraph Routes["App Router (src/app/)"]
        LP["/ (Landing: Desktop + Mobile)"]
        AUTH["/login, /register, /forgot-password"]
        DASH["/dashboard/* (Dark Mode #1f1f1f)"]
    end

    subgraph Providers["Global Providers"]
        THEME["ThemeProvider (Light/Dark cho /)"]
        LANG["LanguageProvider (VI/EN)"]
        SIDEBAR["SidebarContext"]
    end

    subgraph DataLayer["Data Layer (As-Is vs To-Be)"]
        LEAN["src/data/ + src/types/ (Lean Pattern)"]
        DOM["src/domain/ + ServiceContainer (Legacy)"]
        API["To-Be: src/lib/api/ (REST + JWT + STOMP)"]
    end

    LP --> THEME
    LP --> LANG
    DASH --> SIDEBAR
    Routes --> LEAN
    Routes -. "Legacy" .-> DOM
    Routes == "To-Be" ==> API
    API <-->|"REST /api/v1/** & STOMP /ws"| BE["VinFast-BE"]
```

### 2.2 Sơ đồ Điều hướng Trang (Navigation Flow)

```mermaid
flowchart LR
    HOME["/ (Landing Page)"] -->|"Đặt cọc"| MODAL["PreorderSuccessModal"]
    HOME -->|"Đăng nhập"| LOGIN["/login"]
    LOGIN -->|"Chưa có tài khoản"| REG["/register"]
    LOGIN -->|"Quên mật khẩu"| FORGOT["/forgot-password"]
    LOGIN -->|"Thành công"| DASH["/dashboard"]

    DASH --> BK["/dashboard/bookings"]
    DASH --> UN["/dashboard/units & /units/[id]"]
    DASH --> CAL["/dashboard/calendar"]
    DASH --> CLI["/dashboard/clients"]
    DASH --> DRV["/dashboard/drivers"]
    DASH --> FIN["/dashboard/financials/payments & /expenses"]
    DASH --> TRK["/dashboard/tracking"]
    DASH --> MSG["/dashboard/messages"]
```

### 2.3 Sequence Diagram: Đặt cọc & Đăng nhập (`To-Be`)

```mermaid
sequenceDiagram
    actor User as Người dùng
    participant FE as VinFast-FE
    participant BE as VinFast-BE (/api/v1)

    User->>FE: Gửi form Pre-order tại /
    FE->>BE: POST /api/v1/preorders
    BE-->>FE: 201 Created (ApiResponse<PreOrderDTO>)
    FE-->>User: Mở PreorderSuccessModal

    User->>FE: Đăng nhập tại /login
    FE->>BE: POST /api/v1/auth/login
    BE-->>FE: JWT Access Token + User Roles
    FE->>FE: Lưu token & điều hướng /dashboard
```

---

## 3. Yêu cầu Chức năng (Functional Requirements)

| Mã FR | Route / Màn hình | Mô tả chức năng |
| :--- | :--- | :--- |
| **FR-FE01** | `/` | Landing page chia 2 layout `lg:flex` (Desktop) và `lg:hidden` (Mobile); hỗ trợ đổi theme Light/Dark, đổi ngôn ngữ VI/EN, chọn màu xe và gửi form Pre-order. |
| **FR-FE02** | `/login`, `/register`, `/forgot-password` | Đăng nhập, đăng ký, reset mật khẩu 3 bước (Email → `OtpInput` 6 số → Thành công) kèm `PasswordStrengthMeter`. Redirect từ `/auth/*`. |
| **FR-FE03** | `/dashboard` | Tổng quan KPI (`MetricCards`), biểu đồ doanh thu (`EarningsChart`), trạng thái thuê (`RentStatusChart`), bảng booking, tình trạng xe và hoạt động gần đây. |
| **FR-FE04** | `/dashboard/bookings` | Bảng danh sách booking (`FullBookingsTable`), biểu đồ phân kỳ (`BookingsDivergingChart`), modal thêm booking (`AddBookingModal`). |
| **FR-FE05** | `/dashboard/units`, `/units/[id]` | Danh sách đội xe và trang chi tiết thông số/lịch sử từng xe. |
| **FR-FE06** | `/dashboard/calendar` | Lịch tổng hợp (`CalendarGrid`, `ScheduleDetailPanel`) và bộ lọc. |
| **FR-FE07** | `/dashboard/clients`, `/drivers` | Quản lý danh sách khách hàng (`ClientsTable`, `AddClientModal`) và tài xế (`DriverDetailsPanel`, `AddDriverModal`). |
| **FR-FE08** | `/dashboard/financials/*` | Tự động redirect `/dashboard/financials` → `/payments`; quản lý thanh toán và chi phí (`/expenses`). |
| **FR-FE09** | `/dashboard/tracking`, `/messages` | Bản đồ giám sát xe & trạm sạc (`/tracking`) và giao diện chat (`/messages`). |

---

## 4. Yêu cầu Phi chức năng (Non-Functional Requirements)

1. **Theme & Giao diện:**
   - `/dashboard/*` khóa cứng Dark Mode (`#1f1f1f`, borders `#333333`, không có nút đổi theme).
   - `/` hỗ trợ Light/Dark Mode và VI/EN.
2. **Hiệu năng & SEO:**
   - Tối ưu ảnh (`avif`/`webp`, `minimumCacheTTL: 31536000` trong `next.config.ts`).
   - Hỗ trợ GA4 & Meta Pixel qua `AnalyticsScripts.tsx`.
3. **Chất lượng mã nguồn:**
   - TypeScript `strict: true`, vượt qua `npx tsc --noEmit` và `npm run lint`.

---

## 5. Phân tích Gap Hiện trạng (As-Is) & Lộ trình Tích hợp (To-Be)

1. **Chưa có API Call thật:** Toàn bộ `src/` dùng `setTimeout`, state cục bộ hoặc `alert()`/`confirm()`; chưa có JWT/session và route guard cho `/dashboard/*`.
2. **Xung đột Kiến trúc Dữ liệu:** `CLAUDE.md` yêu cầu Lean Next.js Pattern (`src/types/` + `src/data/`), nhưng một số trang dashboard vẫn dùng `src/domain/` + `ServiceContainer.ts`.
3. **Lệch Dữ liệu Mock:** Landing page hiển thị xe máy điện VinFast Klara (VND), trong khi `mockDashboardData.ts` và `MetricCards.tsx` trộn USD (`$8,450`) và xe ngoài VinFast (Aston Martin, Hyundai Sonata, Chevrolet Bolt).
4. **Lộ trình To-Be:**
   - Bước 1: Tạo `src/lib/api/` (fetch wrapper + JWT + unwrap `ApiResponse<T>`).
   - Bước 2: Nối Auth (`/login`, `/register`, `/forgot-password`), `PreOrder` và bảo vệ `/dashboard/*`.
   - Bước 3: Thay thế dần mock data ở các trang Dashboard bằng API thật từ `VinFast-BE`, loại bỏ `src/domain/` dư thừa và bổ sung màn hình **EV Warranty & Service Center** cho `SC_STAFF`, `EVM_STAFF`, `SC_TECHNICIAN`.
