# US-QLPHONG-01 · Điểm hoàn thiện tin đăng

> **Ghi chú rà soát 21/12/2026:** **Hoãn.** Làm lại sau 15/1/2027. Chỉ tiêu "4/4 đạt 100% trước 31/12" phụ thuộc các story đợt 6C, 6D.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Quản lý: Phòng](README.md) (`/quan-ly/phong`) | Quản lý | Trung bình | 6C | Hoãn |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Tin đăng thiếu ảnh, thiếu thông tin làm giảm tỉ lệ đặt nhưng chủ nhà không biết thiếu gì.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Số phòng trống đạt điểm hoàn thiện 100% | 4/4 trước 31/12/2026 |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là chủ nhà, tôi muốn biết tin đăng mỗi phòng còn thiếu gì (ảnh, mô tả, tiện ích, giờ rảnh), để bổ sung cho đủ chuẩn.

## Mô tả vấn đề (sản phẩm)

Không có cách biết trang phòng đã đủ tốt chưa.

## Hành vi

- Điểm %: ≥ 8 ảnh có nhãn (25), mô tả ≥ 300 ký tự (15), ≥ 10 tiện ích (15), đủ chi phí (15), xung quanh có thời gian (10), có giờ rảnh 7 ngày tới (20).
- Thẻ phòng hiện điểm; bấm mở checklist việc còn thiếu, mỗi dòng dẫn thẳng tới ô cần sửa.

## Tiêu chí chấp nhận

### AC-QLPHONG-01.1

- **Given** phòng có 8 ảnh có nhãn, mô tả 300 ký tự, 10 tiện ích, đủ chi phí, xung quanh có thời gian, có giờ rảnh 7 ngày
- **When** quản lý mở trang Phòng
- **Then** điểm là 100% và không có checklist

### AC-QLPHONG-01.2

- **Given** phòng thiếu giờ rảnh
- **When** quản lý xem điểm
- **Then** điểm 80% và checklist có dòng "Mở giờ xem 7 ngày tới" dẫn tới trang mở lịch

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Truy vấn thêm | 0 (tính khi tải trang Phòng) | Đếm truy vấn Supabase trong log máy chủ cho một lượt tải trang |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-QLPHONG-01.1 | — | Chưa có test |
| AC-QLPHONG-01.2 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-QLPHONG-01.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
