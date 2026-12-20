# Khoảng cách, bo góc, bóng

## Lưới

Lưới 4px, 9 bước: `--space-1` 4 · `-2` 8 · `-3` 12 · `-4` 16 · `-5` 20 · `-6` 24 · `-7` 32 · `-8` 48 · `-9` 64.

| Khoảng giữa | Token |
|---|---|
| Icon và chữ, các nút cạnh nhau | `--space-2` |
| Dòng trong một khối | `--space-3` |
| Khối con trong một mục | `--space-4` đến `--space-6` |
| Các mục lớn | `--space-7` |

Lề trang dùng `--gutter`, tự đổi theo màn.

## Lề và cột

| Màn | Lề | Cột nội dung |
|---|---|---|
| Điện thoại < 744 | 24px | 100% |
| Tablet 744–1127 | 40px | 100% |
| Máy tính ≥ 1128 | 80px | tối đa 1120px; trang phòng 58% + 33% thẻ dính |

Khoảng giữa các mục lớn của trang phòng: 32px, ngăn bằng đường kẻ 1px `--border-subtle`.

## Bo góc

| Token | Giá trị | Dùng |
|---|---|---|
| `--radius-sm` | 8px | Nút, ô nhập, nút giờ |
| `--radius-lg` | 12px | Ảnh, thẻ, bản đồ, khối ghi chú |
| `--radius-xl` | 16px | Sheet (góc trên) |
| `--radius-pill` | 999px | Chip, nhãn trạng thái, nút icon tròn |

## Bóng

Chỉ cho phần nổi: thẻ đặt lịch dính, thanh dưới, sheet, popover. Token `--shadow-card: 0 6px 20px rgba(0,0,0,.07)`. Chế độ tối dùng viền `--border-subtle` thay bóng.

## Kích thước

`--size-tap` 44px (vùng chạm tối thiểu) · `--size-button` 48px điện thoại, 44px máy tính · `--size-control` 52px (ô nhập) · `--size-appbar` 56px · `--size-bar` 80px + safe-area · `--size-content` 1120px · `--size-prose` 680px.

## Chuyển động

`--motion-fast` 120ms cho màu khi di chuột, nhấn. `--motion-base` 200ms cho sheet, toast. Không có chuyển động trang trí; tắt hết khi máy bật `prefers-reduced-motion`.

## Lớp

`--z-sticky` 10 · `--z-bar` 20 · `--z-sheet` 30 · `--z-toast` 40. Không dùng số khác.
