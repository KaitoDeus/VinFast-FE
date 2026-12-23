# VinFast-FE — Master Design System (Dual Theme)

## 1. Dual Theme Color Palette

### Dark Theme (Dashboard Default)
- **Canvas:** `#141414`
- **Card / Surface:** `#1f1f1f`
- **Elevated Sub-card / Input:** `#262626` / `#2a2a2a`
- **Borders:** `#333333` (hover `#3a3a3a` / `#444444`)
- **Primary Text:** `#ffffff` · **Secondary Text:** `#cbd5e1` / `#94a3b8`

### Light Theme (Landing, Portal & Dashboard Toggle)
- **Canvas:** `#f4f6f9`
- **Card / Surface:** `#ffffff`
- **Elevated Sub-card / Input:** `#f8fafc`
- **Borders:** `#e2e8f0`
- **Primary Text:** `#0f172a` · **Secondary Text:** `#475569` (ensures WCAG AA `>=4.5:1`)

### Brand & Semantic Accents (WCAG AA Checked)
- **VinFast Signature Blue:** `#1464f4` (hover `#0f52cc`)
- **Electric Cyan Highlight:** `#38bdf8` (Dark) / `#0369a1` (Light text)
- **Primary / Destructive CTA:** `#be123c` (hover `#9f1239`, WCAG AA contrast on white text — replaces inaccessible `#ff3366`)
- **Success:** `#10b981` / `emerald-700` on light · **Warning:** `amber-700` / `amber-400` · **Error:** `rose-700` / `rose-400`

## 2. Typography & Accessibility Floor
- **Font Family:** `Mulish` (via `next/font/google`, Vietnamese + Latin subset, `display: "swap"`).
- **Functional Text Floor:** Minimum **`11px`** (`text-[11px]`) — never use `9px` or `10px` functional text.
- **Heading Hierarchy:** Maintain sequential levels (`h1` → `h2` → `h3`) without skipping levels.
- **Motion:** Avoid bounce/elastic easing on functional UI tooltips and badges.

## 3. Geometry, Media & Dialogs
- **Containers / Modals:** `rounded-2xl` (16px), **Inputs / Buttons:** `rounded-xl` (12px).
- **Native Dialog Ban:** Use accessible `ConfirmModal` (`role="alertdialog"`) and `PromptModal` (`role="dialog"`) with `Escape` handling and Dual Theme support.
- **Vehicle Media:** Use real local JPEGs (`public/cars/*.jpg`), `object-cover`, `aspect-[16/9]` hero framing, and `onError` fallback.
- **Responsive Breakpoints:** Mobile `<640px` (drawer sidebar, stacked cards), Tablet `640–1024px`, Desktop `>=1024px`.
