# US-DATLICH-06 · Thông báo lỗi giữ chỗ dễ hiểu

> **Ghi chú rà soát 21/12/2026:** Code đã dịch các mã lỗi sang lời dễ hiểu và chuyển thẳng tới lịch đã có (BR-39). Story chỉ còn: nút `Giữ lại giờ này`; nút gọi/nhắn khi quá muộn để đổi; giữ dữ liệu đã nhập khi mất mạng.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Chọn giờ và đặt lịch xem](README.md) (`/p/[slug]/chon-gio, /dang-nhap, /dat-lich/[id]`) | Khách | Trung bình | 6A | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Lỗi khó hiểu ở bước cuối làm mất khách đã gần chốt lịch, là lượt mất tốn kém nhất.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ hết giờ giữ chỗ → giữ lại thành công | ≥ 50% |

## User story

Là khách gặp sự cố (hết giờ giữ, giờ bị người khác lấy, quá sát giờ), tôi muốn được nói rõ chuyện gì và làm gì tiếp, để không bỏ cuộc.

## Mô tả vấn đề (sản phẩm)

Lỗi từ cơ sở dữ liệu (`HOLD_EXPIRED`, `TOO_LATE`…) đã được dịch sang lời dễ hiểu, nhưng nhiều lỗi chưa kèm hành động tiếp theo: hết giờ giữ phải chọn lại từ đầu, quá sát giờ không có nút gọi, mất mạng thì mất chữ đã nhập.

## Hành vi

- `HOLD_EXPIRED`: "Hết 15 phút giữ chỗ." **Còn thiếu:** giờ còn trống thì nút `Giữ lại giờ này`; đã mất thì 3 giờ gần nhất.
- Giờ vừa bị chọn: "Giờ này vừa có người chọn" + 3 giờ gần nhất.
- `TOO_LATE`: "Còn dưới 2 tiếng tới giờ xem nên không đổi trên web được. Gọi hoặc nhắn quản lý." **Còn thiếu:** nút gọi và nút nhắn ngay dưới câu.
- Đã có lịch phòng này (BR-39): chuyển thẳng tới lịch đó (đã có).
- **Còn thiếu:** mất mạng thì giữ dữ liệu đã nhập, nút `Thử lại`.

## Tiêu chí chấp nhận

### AC-DATLICH-06.1

- **Given** giữ chỗ hết 15 phút và giờ vẫn còn trống
- **When** khách bấm xác nhận
- **Then** thấy "Hết 15 phút giữ chỗ" và nút `Giữ lại giờ này`

### AC-DATLICH-06.2

- **Given** còn 90 phút tới giờ xem
- **When** khách bấm đổi lịch
- **Then** thấy hướng dẫn gọi/nhắn quản lý, không có mã `TOO_LATE`

### AC-DATLICH-06.3

- **Given** khách đã có lịch phòng 201
- **When** đặt thêm giờ khác cho phòng 201
- **Then** được chuyển tới lịch hiện có

### AC-DATLICH-06.4

- **Given** mất mạng khi gửi form
- **When** khách bấm `Thử lại` khi có mạng
- **Then** dữ liệu đã nhập vẫn còn

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Lượt gọi thêm để lấy giờ thay thế | 0 | Đếm truy vấn Supabase trong log máy chủ cho một lượt tải trang |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-DATLICH-06.1 | — | Chưa có test |
| AC-DATLICH-06.2 | — | Chưa có test |
| AC-DATLICH-06.3 | — | Chưa có test |
| AC-DATLICH-06.4 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-DATLICH-06.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
