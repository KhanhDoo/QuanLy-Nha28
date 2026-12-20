# Chữ

## Font

- **Be Vietnam Pro**: hỗ trợ dấu tiếng Việt tốt, dáng hình học sạch.
- Tải qua `next/font`, `display: swap`, chỉ 4 độ đậm: 400, 500, 600, 700.
- Dự phòng: `system-ui, -apple-system, "Segoe UI", sans-serif`.

## Thang chữ

Dùng qua `font: var(--text-…)` trong [tokens.css](tokens.css), không ghi `font-size` riêng. Đây là 8 kiểu duy nhất; website đang có 13 cỡ khác nhau.

Dòng cao tối thiểu 1,25 lần cỡ chữ vì dấu tiếng Việt xếp chồng (Ễ, Ậ, Ở) dễ chạm dòng trên.

| Token | Dùng cho | Điện thoại (cỡ/dòng) | Máy tính | Đậm |
|---|---|---|---|---|
| `display` | Tên tòa nhà trên ảnh bìa | 32/40 | 48/56 | 700 |
| `h1` | Tên phòng | 22/28 | 26/32 | 600 |
| `h2` | Tiêu đề mục | 20/28 | 22/28 | 600 |
| `h3` | Tiêu đề thẻ, điểm nổi bật | 16/24 | 16/24 | 600 |
| `body` | Nội dung | 16/24 | 16/24 | 400 |
| `body-strong` | Giá, nhãn quan trọng | 16/24 | 16/24 | 600 |
| `small` | Chú thích, thời gian | 14/20 | 14/20 | 400 |
| `micro` | Nhãn trên ảnh (`1 / 12`) | 12/16 | 12/16 | 500 |

## Quy tắc

- Nội dung tối thiểu 14px; 12px chỉ cho nhãn phụ.
- Chữ in hoa chỉ cho nhãn ngắn ≤ 3 từ, có `letter-spacing: 0.04em`.
- Độ dài dòng nội dung 45–75 ký tự (tối đa ~680px).
- Không dùng chữ nghiêng cho tiếng Việt dài (dấu khó đọc).

## Cách viết số và giá

| Ngữ cảnh | Cách viết |
|---|---|
| Thẻ đặt lịch, chi phí | `7.500.000 ₫` |
| Thẻ phòng, thanh tóm tắt | `7,5 tr` |
| Đơn giá | `3.500 ₫/số`, `100.000 ₫/người` |
| Ngày | `Thứ 6, 19/12` (ngắn) · `19 tháng 12, 2026` (đầy đủ) |
| Giờ | `17:00` (24 giờ) |

Không trộn `7,5 tr` và `7.500.000 ₫` trong cùng một khối.
