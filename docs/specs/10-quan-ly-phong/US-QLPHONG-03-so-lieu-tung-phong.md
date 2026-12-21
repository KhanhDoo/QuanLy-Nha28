# US-QLPHONG-03 · Số liệu từng phòng

> **Ghi chú rà soát 21/12/2026:** **Bỏ.** Xem số liệu từng phòng trong PostHog, không cần code.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Quản lý: Phòng](README.md) (`/quan-ly/phong`) | Quản lý | Thấp | 6F | Bỏ |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Chủ nhà không biết phòng nào kém hấp dẫn để sửa ảnh, giá hay mô tả.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Phòng có tỉ lệ xem → đặt < 3% được xử lý | trong 7 ngày |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là chủ nhà, tôi muốn thấy lượt xem trang, số lịch, tỉ lệ đặt của từng phòng trong 7 ngày, để biết phòng nào cần sửa ảnh hay giá.

## Mô tả vấn đề (sản phẩm)

Báo cáo hiện theo nguồn khách, chưa theo phòng.

## Hành vi

- Thẻ phòng: lượt xem 7 ngày, lịch đặt 7 ngày, tỉ lệ xem → đặt, "mở lịch tới …".
- Bấm mở biểu đồ 30 ngày.

## Tiêu chí chấp nhận

### AC-QLPHONG-03.1

- **Given** phòng 201 có 50 sự kiện `room_viewed` và 3 `booking_confirmed` trong 7 ngày
- **When** chủ nhà mở trang Phòng
- **Then** thẻ phòng 201 ghi 50 lượt xem, 3 lịch, 6%

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Nguồn dữ liệu khi tải trang | bảng tổng hợp theo ngày | Đếm truy vấn Supabase trong log máy chủ cho một lượt tải trang |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-QLPHONG-03.1 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-QLPHONG-03.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
