# Màu

Mã màu nằm ở [tokens.css](tokens.css), không chép lại ở đây. File này nói **khi nào dùng màu nào**.

## Vai trò

| Token | Dùng cho | Không dùng cho |
|---|---|---|
| `--accent` + `--on-accent` | Nền nút chính. Mỗi màn chỉ một chỗ | Chữ, icon, viền: vàng trên nền trắng không đọc được |
| `--ink` | Chữ chính, icon, viền nút phụ, **mọi trạng thái đang chọn** (tab, chip, giờ, ngày, tim đã lưu) | |
| `--ink-muted` | Chữ phụ, giá gốc gạch ngang | |
| `--ink-subtle` | Chú thích, mục "không có". Màu chữ nhạt nhất được phép | |
| `--brand` | Liên kết, viền focus | Nút |
| `--surface` | Nền trang | |
| `--surface-sunken` | Nền khối phụ, ô chờ ảnh, nút khi di chuột | |
| `--surface-note` | Khối ưu đãi, ghi chú | |
| `--border` | Viền ô nhập, chip, nút giờ | Đường kẻ trang trí |
| `--border-subtle` | Đường kẻ giữa các mục | Viền thứ bấm được |
| `--success` | Còn trống, đã xác nhận | Trang trí |
| `--warning` | Đang giữ, sắp hết lịch rảnh | Ưu đãi |
| `--danger` | Lỗi, huỷ, hết giờ | Giảm giá |

## Vì sao là vàng

- Đúng màu ban công của tòa nhà, có trong ảnh đại diện trên mọi kênh, nên khách từ Facebook hay Threads sang web thấy cùng một nơi.
- Màu hồng cũ `#e31c5f` quá giống Airbnb.
- Chữ mực trên vàng rõ ở cả chế độ sáng và tối. Màu hồng cũ với chữ trắng chỉ đạt 2,99:1 ở chế độ tối, dưới mức 4,5:1.

## Quy định

- Trạng thái luôn có chữ hoặc icon đi kèm, không chỉ dựa vào màu.
- Tương phản: chữ ≥ 4,5:1, viền và icon bấm được ≥ 3:1. `kiem-tra.py` tính trên cả ba màu nền, sáng và tối.
- Không có bảng màu riêng cho từng trang. Trang chủ đang có bộ `--h-*` riêng, sẽ bỏ ở [US-CHUNG-06](../specs/12-chung/US-CHUNG-06-ap-dung-design-system.md).
- Mọi màn mới phải chụp kiểm tra ở chế độ tối.
