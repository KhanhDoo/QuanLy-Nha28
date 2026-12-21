# US-CHU-06 · Câu hỏi thường gặp

> **Ghi chú rà soát 21/12/2026:** Chưa có FAQ. Bỏ AC-CHU-06.2 (Google không còn hiện FAQ cho web thường, không cần `FAQPage`). Câu về ô tô chờ chủ nhà trả lời câu hỏi mở 3. Thêm 1 câu so sánh hai loại phòng (thay US-KHACH-04 đã bỏ).

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang chủ tòa nhà](README.md) (`/`) | Khách | Trung bình | 6D | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Quản lý mất thời gian trả lời lặp lại cùng câu (cọc, số người, thú cưng), và khách có mèo vẫn đặt lịch rồi đi xem uổng công.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tin nhắn hỏi các câu đã có trong FAQ | đếm tay theo tuần |
| Lịch xem của khách có thú cưng | 0 lượt |

## User story

Là khách, tôi muốn đọc câu trả lời cho các câu hay hỏi (cọc mấy tháng, mấy người ở được, nuôi mèo được không) ngay trên web, để không phải nhắn hỏi rồi chờ.

## Mô tả vấn đề (sản phẩm)

Quản lý trả lời lặp lại cùng câu hỏi qua Zalo, Threads, Facebook. Câu "có nuôi mèo được không" đã gặp nhiều lần.

## Hành vi

- Accordion 5–8 câu ở cuối trang chủ, chủ nhà sửa được.
- Câu mặc định: Hợp đồng bao lâu? Cọc mấy tháng? Tối đa mấy người? Nuôi thú cưng được không? Có chỗ để xe không? (phần ô tô chờ câu hỏi mở 3) Điện, nước tính thế nào? Xem phòng có mất phí không? Bao lâu thì vào ở được? Phòng tách bếp và phòng bếp trong phòng khác nhau thế nào?
- Câu trả lời chỉ dùng thông tin gốc đã xác nhận (cọc 1 tháng, hợp đồng thường 1 năm, tối đa 2 người lớn + 1 trẻ em, không nuôi thú cưng, điện 3.500đ/số, nước 100k/người, dịch vụ 100k/phòng).

## Tiêu chí chấp nhận

### AC-CHU-06.1

- **Given** câu hỏi đang đóng
- **When** khách Tab tới và bấm Enter
- **Then** câu trả lời mở ra, `aria-expanded` đổi thành `true`

### AC-CHU-06.3

- **Given** câu hỏi đang đóng
- **When** xem HTML ban đầu từ máy chủ
- **Then** câu trả lời có sẵn trong HTML

### AC-CHU-06.4

- **Given** câu "Nuôi thú cưng được không?"
- **When** khách mở
- **Then** trả lời không nuôi thú cưng, đúng thông tin gốc

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| JS thêm phía khách | 0 KB (dùng `<details>`) | Báo cáo dung lượng `next build` (First Load JS) |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-CHU-06.1 | — | Chưa có test |
| AC-CHU-06.3 | — | Chưa có test |
| AC-CHU-06.4 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-CHU-06.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
