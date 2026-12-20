# US-DATLICH-04 · Màn xác nhận có dự định ở và chính sách huỷ

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Chọn giờ và đặt lịch xem](README.md) (`/p/[slug]/chon-gio, /dang-nhap, /dat-lich/[id]`) | Khách | Cao | 6A | Nháp |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Quản lý phải gọi hỏi lại số người, ngày vào ở; khách không biết chính sách huỷ nên huỷ muộn hoặc không đến.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ vắng mặt | ≤ 15% |
| Tỉ lệ huỷ muộn | ≤ 10% |
| Cuộc gọi hỏi thông tin trước buổi xem | giảm 50% |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách, tôi muốn xem lại giờ hẹn, điền thông tin ngắn và biết rõ chính sách đổi/huỷ trước khi bấm xác nhận, để yên tâm và không bị bất ngờ.

## Mô tả vấn đề (sản phẩm)

Màn xác nhận hiện thiếu chính sách huỷ và không hỏi dự định ở (số người, trẻ em, ngày muốn vào), nên quản lý phải hỏi lại qua điện thoại.

## Hành vi

- Đồng hồ giữ chỗ 15 phút dạng pill; chỉ đổi màu cảnh báo khi < 3 phút.
- Khối "Chuyến xem của bạn": ngày, giờ, nút `Sửa`.
- Thông tin: họ tên, SĐT (điền sẵn), số người đi xem (1–3), số người sẽ ở, có trẻ em không, ngày muốn vào ở, ghi chú.
- Thẻ phòng (ảnh, tên, giá) + tóm tắt chi phí.
- Chính sách: "Đổi hoặc huỷ miễn phí trước giờ xem 2 tiếng. Tối đa 2 lần đổi."
- Khách từng vắng mặt (BR-26): thay "chốt luôn" bằng "Lịch của bạn cần chủ nhà xác nhận".
- Số người ở > 2 người lớn + 1 trẻ em: cảnh báo nhẹ theo nội quy (không chặn đặt xem).

## Tiêu chí chấp nhận

### AC-DATLICH-04.1

- **Given** khách ở màn xác nhận, giữ chỗ còn 5 phút
- **When** đồng hồ chạy
- **Then** pill màu thường; còn dưới 3 phút thì đổi màu cảnh báo

### AC-DATLICH-04.2

- **Given** khách bấm xác nhận khi thiếu SĐT
- **When** form gửi
- **Then** lỗi hiện dưới ô SĐT, focus nhảy tới ô đó

### AC-DATLICH-04.3

- **Given** khách nhập 3 người lớn sẽ ở
- **When** rời ô
- **Then** hiện cảnh báo nội quy tối đa 2 người lớn + 1 trẻ em, vẫn cho xác nhận

### AC-DATLICH-04.4

- **Given** khách từng vắng mặt
- **When** mở màn xác nhận
- **Then** ghi "Lịch của bạn cần chủ nhà xác nhận"

### AC-DATLICH-04.5

- **Given** khách xác nhận xong
- **When** quản lý mở chi tiết lịch
- **Then** thấy số người, trẻ em, ngày muốn vào ở

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Thời gian xử lý xác nhận | ≤ 800 ms p75 | Log máy chủ |

## Dữ liệu

- `bookings`: thêm `party_size`, `planned_occupants`, `has_children`, `move_in_date`.

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-DATLICH-04.1 | — | Chưa có test |
| AC-DATLICH-04.2 | — | Chưa có test |
| AC-DATLICH-04.3 | — | Chưa có test |
| AC-DATLICH-04.4 | — | Chưa có test |
| AC-DATLICH-04.5 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-DATLICH-04.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
