# CHANGELOG — MyTools

Định dạng theo [Keep a Changelog]. Ngày: YYYY-MM-DD.

## [2.1.0] — 2026-12-14
### Added
- **Markdown Preview** (tab mới trong nhóm *Văn bản*): dán hoặc soạn Markdown ở khung trên để xem trước định dạng trực tiếp ở khung bên dưới (100% client-side, không dùng thư viện ngoài).
  - Hỗ trợ GFM: tiêu đề H1–H6, **đậm**, *nghiêng*, ~~gạch ngang~~, `inline code`, fenced code block (kèm nút **Copy**), blockquote, danh sách lồng nhau, **Task List** (`[ ]` / `[x]`), bảng căn lề cột, liên kết, autolink, ảnh và đường kẻ ngang.
  - An toàn XSS: escape HTML thô và chặn các URL scheme nguy hiểm (`javascript:`, `vbscript:`, `data:`...).
  - Thanh công cụ: bật/tắt **Xuống dòng tự động**, **Mẫu thử**, **Copy HTML**, **Tải `.md`**, **Xóa**, đếm **Từ / Dòng / Ký tự**, cùng chế độ chuyển đổi **Xem trước / Mã HTML**.
- Cập nhật `HDSD.md` và `docs.html`.

## [2.0.0] — 2026-12-13
### Changed — Redesign toàn bộ giao diện (Compact Bento Workspace)
- **Sidebar khoa học & gọn hơn (`224px`):**
  - Phân nhóm 9 công cụ thành 4 danh mục rõ ràng: *Tài chính & Trading*, *Tiện ích & Đổi đơn vị*, *Văn bản*, *Tạo mã*.
  - Thêm ô **Tìm công cụ nhanh** (hỗ trợ phím tắt `/`, `Enter` chọn nhanh, `Esc` xóa).
  - Thêm nút **thu gọn sidebar** thành thanh icon `62px` (lưu trạng thái vào `localStorage`) để mở rộng tối đa không gian làm việc.
- **Tối ưu không gian đa cột (Bento Layout) trên màn hình rộng:**
  - **Âm Lịch:** 2 cột (Lịch tháng + Đổi ngày bên trái | Bảng 12 giờ con giáp bên phải) — hiển thị trọn vẹn trong 1 khung hình.
  - **Trading Calculator:** 3 thẻ đặt song song ngang nhau (Commission | Profit Win Rate | Min Win Rate).
  - **Lãi Kép:** 2 cột (Thiết lập + Thống kê bên trái | Bảng chi tiết cao tối đa bên phải).
  - **Percentage & BMI:** 2 cột cân đối (BMI bổ sung bảng phân loại WHO bên cạnh).
  - **Text Counter:** 2 cột (Khung soạn thảo bên trái | Thống kê trực tiếp bên phải).
  - **Diff Text:** Gộp 5 chỉ số thống kê thành pill gọn trên header kết quả để tăng diện tích xem diff.
  - **Weight Converter:** Tách *Quy đổi nhanh* / *Hàng loạt (Batch)* bằng subtab; 3 nhóm đơn vị (Metric | Imperial | Kim loại quý & Vàng) đặt song song 3 cột.
  - **QR Code:** Chia Customizer thành 4 subtab gọn (*Màu sắc*, *Hình dạng*, *Logo & Khung*, *Kỹ thuật*) đặt cạnh khung xem trước — vừa khít trong 1 màn hình không cần cuộn dài.
- Giảm khoảng trống thừa, chuẩn hóa mật độ hiển thị gọn gàng trên desktop và giữ nguyên responsive mượt trên tablet/mobile (375px).

## [1.6.0] — 2026-12-13
### Added
- **Weight Converter** (tab mới): chuyển đổi 16 đơn vị khối lượng (Hệ mét, Hệ Anh/Mỹ kèm tách `st + lb`, Kim loại quý Troy & Vàng VN Lượng/Chỉ).
  - Chọn độ chính xác (Đầy đủ / 2 / 4 / 6 số lẻ), bật/tắt công thức quy đổi, so sánh trực quan, hoán đổi đơn vị, copy từng ô, xuất CSV (UTF-8 BOM) và **chuyển đổi hàng loạt (Batch)**.
- **QR Code Generator & Customizer** (tab mới): kết hợp tạo mã QR & tùy biến giao diện thuần client-side (`js/qr-engine.js` chuẩn ISO/IEC 18004, không cần CDN ngoài).
  - 7 loại nội dung: URL, Văn bản, WiFi, Email, Điện thoại, SMS, vCard (hiển thị bộ đếm ký tự/bytes & phiên bản QR).
  - Tùy chỉnh: 6 bảng màu nhanh, đơn sắc / Linear / Radial gradient, nền trong suốt, màu riêng góc định vị, hình dạng chấm & góc (Vuông / Bo góc / Tròn), chèn Logo (tự nâng ECC lên H), khung chữ (Caption Frame), cảnh báo độ tương phản thấp.
  - Xuất **PNG** (256–2000 px), **SVG** vector và **Copy ảnh** vào clipboard.
- Cập nhật `HDSD.md` và `docs.html`.

## [1.5.0] — 2026-12-13
### Added
- **Diff Text** (tab mới): so sánh 2 đoạn văn bản thuần client-side bằng thuật toán Myers diff.
  - Hai chế độ hiển thị: **Song song** (Split) và **Gộp dòng** (Unified).
  - Tô sáng inline từng từ thay đổi (Unicode-safe cho tiếng Việt có dấu) và escape HTML an toàn.
  - Tùy chọn: **Bỏ qua hoa/thường**, **Bỏ qua khoảng trắng**, **Chỉ dòng khác** (thu gọn dòng giống nhau).
  - Thao tác nhanh: **⇄ Đổi chỗ**, **Mẫu thử**, **✕ Xóa** và thống kê Thêm / Xóa / Sửa / Giống nhau / Tương đồng (%).
- Cập nhật `HDSD.md` và `docs.html`.

## [1.4.0] — 2026-07-04
### Changed — Responsive mobile/tablet
- Nav bọc trong `<nav class="navlist">`.
- **Tablet (≤1024px)**: sidebar hẹp lại 216px.
- **Mobile (≤760px)**: sidebar → top bar; nav thành **thanh cuộn ngang** (scroll-snap, không wrap), tab dạng pill; topbar/card thu gọn.
- **Phone (≤480px)**: input grid xếp 1 cột, result chip 2 cột, `.pc-line` stack full-width, bảng + lịch âm co lại (cell 44px), subtab full-width.
- Fix thứ tự CSS: dồn toàn bộ media query xuống cuối file để override thắng base rule (trước đó base đặt sau nên đè mất responsive).
- Verify: 375px không tràn ngang, nav cuộn được; 1280px giữ nguyên sidebar/active-bar/3-cột.

## [1.3.1] — 2026-07-04
### Changed
- Tách `index.html`: CSS → `css/style.css`, JS → `js/app.js`. HTML chỉ còn markup + `<link>`/`<script src>`. Không đổi logic, verify chạy đúng.

## [1.3.0] — 2026-07-04
### Changed — Redesign UX (theo 100 UX tips của Intechnic)
- **Visibility of system status**: thêm **topbar** hiện tên + mô tả tool đang mở, cập nhật theo nav.
- **Recognition of location**: nav active có thanh accent bên trái + icon phát sáng.
- **Fitts's law**: mọi target ≥ 44px (nav, input, button); button phụ ≥ 38–40px.
- **Contrast (WCAG AA)**: muted `#8b949e → #a3adbb`, text sáng hơn, accent `#2f81f7 → #4c9dff`.
- **Visual hierarchy**: type scale rõ hơn (topbar 24px, card title 17px), input 16px (chống zoom iOS).
- **Spacing rhythm**: token 8px (`--s1..--s6`) áp dụng nhất quán.
- **Feedback**: button có active-press + shadow động, card hover nâng, focus-visible ring.
- **Output vs input**: result chip có viền accent trái + value 24px đậm để phân biệt kết quả.
- **Accessibility**: `prefers-reduced-motion` tắt animation; subtab gộp thành segmented control.
- Đồng bộ palette mới sang `docs.html`.

## [1.2.2] — 2026-07-04
### Added
- Favicon cho `index.html` + `docs.html`. Rename 4 icon trong `res/`: `tool-box (1..4).png` → `favicon-{32,64,256,512}x{...}.png` (theo kích thước thật), 512 dùng apple-touch-icon.
### Changed
- Logo web (sidebar + docs header) đổi từ chữ "MT" sang ảnh `res/favicon-256x256.png`.
- Âm Lịch: ô nhập ngày đổi từ `type=date` sang text **dd/mm/yyyy** (có validate, tính lại khi gõ).

## [1.2.1] — 2026-07-04
### Changed
- Âm Lịch: chuyển **Lịch âm theo tháng** lên đầu tab.
- Giờ 12 con giáp: thêm dropdown **múi giờ** (mặc định UTC+7) — dòng giờ hiện tại tô xanh + chấm ●, đổi múi giờ cập nhật ngay.

## [1.2.0] — 2026-07-04
### Added
- **BMI Calculator** (theo calculator.net): Metric (cm/kg) + US (ft·in/lb), BMI, phân loại (gầy/bình thường/thừa cân/béo phì), khoảng cân nặng khỏe mạnh, thanh scale màu có mũi tên vị trí.
- **Âm Dương Lịch** — thuật toán **Hồ Ngọc Đức** (public domain, thuần JS, không API, múi giờ VN +7):
  - Đổi dương → âm, can chi năm / tháng / ngày, tiết khí.
  - Bảng **12 giờ con giáp** (can chi từng giờ theo ngày).
  - **Lịch âm theo tháng** dạng grid, điều hướng tháng trước/sau, đánh dấu hôm nay, mùng 1 hiện tháng âm.
  - Đã verify: Tết Canh Tý (25/1/2020), Giáp Ngọ (31/1/2014), Giáp Thìn (10/2/2024) khớp chính xác.
- **Text Counter + Case Converter** (theo wordcounter.net + caseconverter.cc): đếm ký tự / không dấu cách / từ / câu / đoạn / dòng + thời gian đọc; convert UPPER, lower, Sentence, Title, aLtErNaTiNg, InVeRsE, Xóa.
- Đơn vị: tất cả **client-side thuần**, không gọi API ngoài → deploy được GitHub Pages.
- `.claude/launch.json` (python http.server) để preview cục bộ.

## [1.1.0] — 2026-07-04
### Added
- **Percentage Calculator** (tab mới, theo calculator.net):
  - 3 dạng cơ bản: `P% của B`, `A là bao nhiêu % của B`, `A là P% của số nào`.
  - **Percentage Change** — % tăng/giảm từ V₁ → V₂ (màu xanh/đỏ theo dấu).
  - **Percentage Difference** — `|V₁−V₂| / ((V₁+V₂)/2)`.
  - Tất cả live-calc (tính ngay khi gõ), format số kiểu `en-US`.
- Docs: `HDSD.md`, `docs.html`, `CHANGELOG.md`.

## [1.0.0] — 2026-07-04
### Added
- Gộp 3 tool rời thành 1 trang `index.html` (single-file, dark trading theme):
  - **Commission** (từ `CommissionCalc/main.cpp`) — commission + min point to win.
  - **Risk / Reward** (từ `RR Winrate calc/main.py`) — profit/trade theo win rate + min win rate.
  - **Lãi Kép** (từ `Laikep/`) — 2 mode: lãi kép + rút, và tính từ mục tiêu.
- Thiết kế lại UI: layout **sidebar menu** + content, responsive (<720px sidebar xuống top).

### Notes
- Logic gốc giữ nguyên 100%, chỉ port sang JS thuần.
- Nguồn cũ vẫn còn trong các thư mục con (`CommissionCalc/`, `Laikep/`, `RR Winrate calc/`).
