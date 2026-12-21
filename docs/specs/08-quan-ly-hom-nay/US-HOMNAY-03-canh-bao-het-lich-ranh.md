# US-HOMNAY-03 · Cảnh báo phòng sắp hết lịch rảnh

> **Ghi chú rà soát 21/12/2026:** Code đã có cảnh báo phòng sắp hết lịch rảnh với ngưỡng 7 ngày. Giữ ngưỡng 7 ngày như code (bản cũ ghi 3 ngày, yếu hơn cửa sổ đặt lịch 7 ngày); bỏ AC-HOMNAY-03.3 (đổi ngưỡng trong cài đặt). Story chỉ còn: nút "Mở thêm" đi đúng trang mở lịch của phòng đó.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Quản lý: Việc cần làm](README.md) (`/quan-ly (tab đầu)`) | Quản lý | Cao | 6B | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Phòng còn trống mà hết giờ xem là mất khách âm thầm: khách vào web thấy không đặt được và đi.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Số ngày một phòng trống không có giờ rảnh 7 ngày tới | 0 ngày |
| Lượt xem trang phòng gặp "Chưa mở giờ xem" | 0 |

## User story

Là quản lý, tôi muốn được báo khi một phòng còn trống mà chưa mở đủ giờ xem cho 7 ngày tới, để mở thêm kịp, không để khách vào web thấy hết giờ.

## Mô tả vấn đề (sản phẩm)

Phòng còn trống nhưng hết giờ rảnh là mất khách âm thầm; quản lý chỉ biết khi xem lịch từng phòng.

## Hành vi

- Với mỗi phòng `trong` và link bật: tính ngày cuối có giờ rảnh (đã có).
- Ngày cuối có giờ rảnh cách hôm nay dưới 7 ngày (bằng cửa sổ đặt lịch): thẻ cảnh báo "Phòng 203 chỉ mở lịch tới 19/12 (còn 2 ngày)" + nút `Mở thêm`.
- **Còn thiếu:** `Mở thêm` mở trang mở lịch (`/quan-ly/lich/mo-lich`) đã chọn sẵn đúng phòng đó.
- Không còn giờ nào: mức đỏ "Phòng 203 không còn giờ xem".
- Tóm tắt buổi sáng qua Telegram (đã có) thêm dòng cảnh báo này.

## Tiêu chí chấp nhận

### AC-HOMNAY-03.1

- **Given** phòng 203 `trong`, giờ rảnh cuối là 2 ngày tới
- **When** quản lý mở Việc cần làm
- **Then** thấy "Phòng 203 chỉ mở lịch tới … (còn 2 ngày)" và nút `Mở thêm`

### AC-HOMNAY-03.2

- **Given** phòng 201 `da_thue` không có giờ rảnh
- **When** quản lý mở Việc cần làm
- **Then** không có cảnh báo cho phòng 201

### AC-HOMNAY-03.4

- **Given** phòng có cảnh báo
- **When** tóm tắt buổi sáng Telegram gửi
- **Then** có dòng cảnh báo phòng đó

### AC-HOMNAY-03.5

- **Given** thẻ cảnh báo phòng 203 đang hiện
- **When** quản lý bấm `Mở thêm`
- **Then** trang mở lịch mở ra với phòng 203 đã chọn sẵn

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Số truy vấn | 1 (`max(starts_at)` theo phòng) | Đếm truy vấn Supabase trong log máy chủ cho một lượt tải trang |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-HOMNAY-03.1 | — | Chưa có test |
| AC-HOMNAY-03.2 | — | Chưa có test |
| AC-HOMNAY-03.4 | — | Chưa có test |
| AC-HOMNAY-03.5 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-HOMNAY-03.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
