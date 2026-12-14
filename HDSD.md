# HDSD — MyTools Trading Toolkit

Mở `index.html` bằng trình duyệt. Chọn tool ở **sidebar menu** bên trái.

---

## 1. 💰 Commission

Tính phí commission và số **point tối thiểu** để hòa/thắng lệnh.

| Input | Ý nghĩa |
|---|---|
| Tick Price | Giá trị tiền của 1 point |
| Commission / 1 Lot | Phí broker thu trên 1 lot |
| Lot Size | Khối lượng lệnh |

**Công thức:**
```
commission = (comPerLot * 0.01) * (lotSize / 0.01)
minPoint   = commission / tickPrice + 1   (làm tròn xuống 2 số lẻ)
```
Tính ngay khi gõ. VD: tick=0.01, com=4.5, lot=0.21 → commission=**9.45**, min point=**946.00**.

---

## 2. 📊 Risk / Reward

**Card 1 — Profit theo Win Rate:** kỳ vọng lợi nhuận mỗi lệnh (đơn vị R).
```
profit = winRate * reward − (1 − winRate) * risk
```
profit dương → xanh, âm → đỏ.

**Card 2 — Min Win Rate cần thiết:** win rate tối thiểu để đạt profit kỳ vọng.
```
minWinRate = (profit + risk) / (reward + risk)
```
VD: R:R = 1:9, muốn +1R/lệnh → cần win rate ≥ **20%**.

---

## 3. 📈 Lãi Kép

Hai chế độ (subtab):

### a) Lãi kép + Rút
Mô phỏng lãi kép từng kỳ, có nạp thêm và rút định kỳ.

| Input | Ý nghĩa |
|---|---|
| Vốn ban đầu | Số vốn khởi điểm |
| Lãi suất (%) | Lãi mỗi kỳ |
| Thêm mỗi kỳ | Nạp thêm mỗi kỳ |
| Số kỳ thêm | `-1` = nạp suốt kỳ hạn |
| Kỳ hạn | Tổng số kỳ |
| Rút mỗi kỳ (%) | % lãi rút ra mỗi kỳ |
| Bắt đầu rút từ kỳ | Kỳ đầu tiên bắt đầu rút |

Bảng: Kỳ · Vốn · Tổng Lãi · Rút. Kèm bảng thống kê tổng.

### b) Từ Mục Tiêu
Cho vốn đầu + mục tiêu + số kỳ → tính **% cần mỗi kỳ** để đạt mục tiêu.
```
dailyFactor = (target / initial) ^ (1 / days)
%mỗi kỳ     = (dailyFactor − 1) * 100
```
Ô Mục Tiêu ↔ Phần trăm liên kết 2 chiều (đổi ô này ô kia tự cập nhật).

**Quy ước:** 1 năm = 52 tuần / 260 ngày (trừ T7-CN); 1 tháng = 24 ngày.

---

## 4. % Percentage

3 dạng cơ bản (điền 2 ô, kết quả tự hiện):

| Dạng | Công thức |
|---|---|
| Bao nhiêu là **P%** của **B** | `P/100 * B` |
| **A** là bao nhiêu % của **B** | `A/B * 100` |
| **A** là **P%** của số nào | `A / (P/100)` |

**Percentage Change** — % tăng/giảm V₁ → V₂:
```
change = (V₂ − V₁) / |V₁| * 100
```
**Percentage Difference** — chênh lệch tương đối:
```
diff = |V₁ − V₂| / |(V₁ + V₂) / 2| * 100
```

---

## 5. ⚖️ BMI

Chỉ số khối cơ thể, 2 hệ đơn vị (subtab): **Metric** (cm/kg) hoặc **US** (ft·in/lb).
```
BMI = kg / (m)²
```
| BMI | Phân loại |
|---|---|
| < 18.5 | Gầy |
| 18.5 – 24.9 | Bình thường |
| 25 – 29.9 | Thừa cân |
| ≥ 30 | Béo phì |

Hiển thị: BMI, phân loại (màu), khoảng cân nặng khỏe mạnh (BMI 18.5–25), thanh scale có mũi tên vị trí. Live-calc.

---

## 6. 🌙 Âm Dương Lịch

Đổi dương → âm, không cần internet (thuật toán Hồ Ngọc Đức, múi giờ VN +7).

- **Chọn ngày** hoặc bấm **Hôm nay** → hiện âm lịch, can chi năm/tháng/ngày, tiết khí.
- **Giờ 12 con giáp**: bảng can chi từng khung 2 giờ (Tý 23–01 … Hợi 21–23). Chọn **múi giờ** (mặc định UTC+7) → dòng giờ hiện tại tô xanh có chấm ●.
- **Lịch tháng**: ô lớn = ngày dương, số nhỏ = ngày âm (mùng 1 tô xanh + hiện tháng âm). Nút ‹ › đổi tháng.

Can (10): Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý.
Chi (12): Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi.

---

## 7. 🔤 Text Counter + Case

Dán/nhập văn bản vào ô → đếm live:

| Chỉ số | Cách tính |
|---|---|
| Ký tự | tổng độ dài |
| Không dấu cách | bỏ mọi khoảng trắng |
| Từ | tách theo khoảng trắng |
| Câu | kết thúc bởi `. ! ? …` |
| Đoạn | khối tách bởi dòng trống |
| Dòng | số dòng `\n` |
| Đọc | ~200 từ/phút |

Nút convert: **UPPER**, **lower**, **Sentence case**, **Title Case**, **aLtErNaTiNg**, **InVeRsE**, **✕ Xóa**.

---

## 8. 🔀 Diff Text

So sánh khác biệt giữa 2 đoạn văn bản (thuật toán Myers diff, thuần JS client-side):

- **Chế độ hiển thị**: **Song song** (Split 2 cột kèm số dòng) hoặc **Gộp dòng** (Unified).
- **Tô sáng từng từ**: Dòng bị sửa được so sánh cấp độ từ/ký hiệu (hỗ trợ tiếng Việt có dấu) và tô sáng `<mark>` phần xóa/thêm.
- **Tùy chọn**:
  - **Bỏ qua hoa/thường**: Không phân biệt chữ hoa/thường khi so sánh.
  - **Bỏ qua khoảng trắng**: Bỏ qua khác biệt khoảng trắng đầu/cuối dòng và khoảng trắng liên tiếp.
  - **Chỉ dòng khác**: Thu gọn các dòng giống nhau thành `⋯ N dòng giống nhau ⋯`.
- **Thao tác nhanh**: **⇄ Đổi chỗ** (hoán đổi 2 ô), **Mẫu thử**, **✕ Xóa**.
- **Thống kê**: Số dòng **Thêm**, **Xóa**, **Sửa**, **Giống nhau** và tỷ lệ **Tương đồng (%)**.

---

## 9. 🏋️ Weight Converter

Quy đổi khối lượng tức thì giữa **16 đơn vị** (thuần client-side):

- **Hệ mét (Metric):** Kilogram (`kg`), Gram (`g`), Milligram (`mg`), Tấn mét (`t`).
- **Hệ Anh / Mỹ (Imperial):** Pound (`lb`), Ounce (`oz`), Stone (`st` — kèm quy đổi `st + lb`), Tấn ngắn Mỹ (2,000 lb), Tấn dài Anh (2,240 lb).
- **Kim loại quý & Vàng:** Troy Ounce (`oz t`), Troy Pound (`lb t`), Pennyweight (`dwt`), Carat (`ct`), Grain (`gr`), Lượng/Cây vàng (`37.5 g`), Chỉ vàng (`3.75 g`).
- **Tiện ích:** Chọn số chữ số thập phân (**Đầy đủ / 2 / 4 / 6**), bật **Hiện công thức**, hoán đổi đơn vị nhanh, **Copy** từng kết quả, **Tải CSV** và **Chuyển đổi hàng loạt (Batch)** theo từng dòng.

---

## 10. 🔳 QR Code Generator & Customizer

Tạo và tùy biến mã QR hoàn toàn trên trình duyệt (chuẩn ISO/IEC 18004, hỗ trợ UTF-8, không dùng CDN ngoài):

- **7 loại nội dung:** URL, Văn bản, WiFi (WPA/WEP/không mật khẩu), Email, Điện thoại, SMS, vCard.
- **Màu sắc & Gradient:** 6 bảng màu nhanh (Classic, Sunset, Ocean, Forest, Midnight, Mono), đơn sắc / Linear Gradient (tùy chỉnh góc) / Radial Gradient, nền trong suốt, màu riêng cho 3 góc định vị.
- **Hình dạng:** Tùy chọn độc lập kiểu chấm dữ liệu, khung góc và tâm góc (**Vuông / Bo góc / Tròn**).
- **Logo & Khung chữ:** Upload logo chèn giữa mã QR (tự động chuyển mức sửa lỗi sang **H — 30%**, hỗ trợ chỉnh kích thước & nền trắng), thêm khung chữ kêu gọi quét (*QUÉT TÔI*).
- **Xuất file:** Tải **PNG** (256px → 2000px), tải **SVG** vector sắc nét, hoặc **Copy ảnh** trực tiếp.

---

## 11. 📝 Markdown Preview

Dán hoặc soạn Markdown ở khung phía trên để xem kết quả định dạng trực tiếp ở khung bên dưới (GFM-compatible, thuần JS client-side):

- **Hỗ trợ cú pháp GFM đầy đủ:** Tiêu đề (`#` – `######`), chữ **đậm**, *nghiêng*, ~~gạch ngang~~, `inline code`, khối code (fenced code block kèm nút Copy nhanh), blockquote, danh sách có/không thứ tự lồng nhau, **Task List** (`- [ ]` / `- [x]`), bảng dữ liệu căn lề cột, liên kết, ảnh và đường kẻ ngang (`---`).
- **Tùy chọn & Chế độ xem:** Bật/tắt **Xuống dòng tự động**; chuyển nhanh giữa tab **Xem trước** và **Mã HTML** để kiểm tra hoặc lấy mã HTML sạch.
- **Thao tác nhanh:** **Mẫu thử**, **📋 Copy HTML**, **⬇ Tải .md**, **✕ Xóa** và thống kê số **Từ · Dòng · Ký tự** trực tiếp.

---

## Ghi chú kỹ thuật
- `index.html` là **single-file**: HTML + CSS + JS trong 1 file, không cần server, mở trực tiếp.
- Source gốc lưu trong: `CommissionCalc/`, `Laikep/`, `RR Winrate calc/`.
- Xem thay đổi ở [CHANGELOG.md](CHANGELOG.md), tài liệu trực quan ở [docs.html](docs.html).
