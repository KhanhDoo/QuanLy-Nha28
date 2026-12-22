# Thành phần dùng chung

Thành phần nền đã có CSS ở [thanh-phan.css](thanh-phan.css), xem tại [xem-thu.html](xem-thu.html). Các thành phần còn lại làm cùng story ghi trong ngoặc.

## Trạng thái, giống nhau ở mọi thành phần

| Trạng thái | Cách hiện |
|---|---|
| Di chuột | Nền đổi sang `--surface-sunken`; nút chính sang `--accent-hover` |
| Focus | Viền 3px `--brand`, cách 2px |
| Đang chọn | Viền hoặc nền `--ink`, kèm `aria-pressed` / `aria-current` / `checked` |
| Vô hiệu | Chữ `--ink-subtle`, viền nhạt, `disabled` thật |
| Đang tải | `aria-busy="true"`, giữ nguyên bề rộng nút |
| Lỗi | Viền `--danger` + câu nói cách sửa |

## Danh sách

| Thành phần | Mô tả | Trạng thái cần có |
|---|---|---|
| `Button` | `.btn-primary` (nền `--accent`, mỗi màn một nút), `.btn` (viền), `.btn-danger`, `.btn-ghost` (chữ gạch chân). Cao 48px điện thoại / 44px máy tính | thường, di chuột, focus, nhấn, vô hiệu, đang tải |
| `IconButton` | Nút tròn 32–40px, vùng chạm 44px, bắt buộc `aria-label` | như trên |
| `Chip` | Bộ lọc, chọn ngày; chọn = viền đậm 2px | thường, chọn, vô hiệu (0 kết quả) |
| `Pill` | Nhãn trạng thái có chấm màu + chữ | trống, giữ, thuê, sửa |
| `RoomCard` | Ảnh trượt 4:3 + tim + pill + tên + tóm tắt + giá (US-CHU-03) | thường, đã thuê (mờ), đang tải |
| `Feature` | Icon 24 + tiêu đề + 1 dòng (đã có `.feat`) | |
| `AmenityItem` | Icon 24 + nhãn; biến thể đang hoàn thiện (thêm dòng ngày) và không có (gạch) | |
| `CostTable` | Bảng chi phí; không có công cụ ước tính, chủ nhà đã bỏ (US-PHONG-04) | |
| `HeroPhotos` | `.hm-photos`: ảnh tòa nhà đầu trang chủ. Ảnh lớn dọc 3:4 bên trái, bên phải ảnh ngang trên, ảnh dọc dưới. Khe 4px điện thoại / 8px từ 744px | 3 ảnh, 2 ảnh |
| `Sheet` | Trượt từ dưới (điện thoại) / hộp giữa (máy tính); nút X, Esc, bẫy focus, trả focus | mở, đóng |
| `Lightbox` | Xem ảnh toàn màn hình (US-ANH-04) | |
| `DateStrip` | Dải 7 ngày cuộn ngang, `radiogroup` | có giờ, không giờ, đang chọn, hôm nay |
| `SlotGrid` | Lưới nút giờ chia Sáng/Chiều/Tối | trống, đang giữ (mờ), đang chọn |
| `BookingCard` | Thẻ đặt lịch dính trên máy tính (US-PHONG-06) | |
| `BottomBar` | Thanh dưới khách: giá + nút (US-PHONG-05) | |
| `RatingSummary` | Điểm + số đánh giá + thanh hạng mục (US-DANHGIA-03) | < 3 đánh giá, ≥ 3 |
| `ReviewCard` | Tên, tháng, sao, nhận xét 4 dòng, trả lời chủ nhà | |
| `HostCard` | Ảnh, tên, năm, huy hiệu, chỉ số phản hồi, nút nhắn (US-CHUNHA-01) | |
| `Toast` | Thông báo ngắn, `role="status"`, tự ẩn 4s | |
| `Alert` | Lỗi có hành động, `role="alert"` (US-DATLICH-06) | |
| `Skeleton` | Khối xám đúng bố cục, tôn trọng `prefers-reduced-motion` | |
| `EmptyState` | Icon + câu ngắn + 1 hành động | |
| `TimelineItem` | Lịch trong tab Hôm nay của quản lý (US-HOMNAY-01) | chưa gọi, đã gọi, đã xem, vắng |
| `RoomAvailabilityRow` | Hàng lịch theo phòng "mở tới" (US-LICH-01) | đủ, sắp hết, hết |

Mỗi thành phần mới phải có: ví dụ ở chế độ sáng/tối, trạng thái focus nhìn rõ, nhãn trợ năng, và không phụ thuộc thư viện UI ngoài.
