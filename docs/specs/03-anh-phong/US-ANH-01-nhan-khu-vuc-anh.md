# US-ANH-01 · Gắn nhãn khu vực và mô tả cho ảnh

> **Ghi chú rà soát 21/12/2026:** **Hoãn.** Làm lại khi có ảnh thật. Khi làm chỉ giữ chú thích ảnh để làm `alt`; bỏ bộ cỡ WebP (upload đã thu ảnh về 2048px).

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Ảnh phòng](README.md) (`/p/[slug] (thư viện) và /p/[slug]/anh`) | Khách + Quản lý | Trung bình | 6C | Hoãn |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Ảnh không nhãn và không mô tả khiến khách không biết đang xem khu vực nào, và trang không đạt chuẩn trợ năng (rủi ro mất nhóm khách dùng trình đọc màn hình).

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Số phòng có ≥ 8 ảnh có nhãn | 4/4 phòng trống |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là quản lý, tôi muốn gắn mỗi ảnh vào một khu vực (Phòng ngủ, Bếp, Ban công…) và viết mô tả ngắn, để trang hiển thị ảnh theo nhóm và khách khiếm thị nghe được ảnh có gì.

## Mô tả vấn đề (sản phẩm)

Ảnh hiện chỉ có thứ tự. `alt` là "Ảnh Phòng 201 3", không mô tả gì.

## Hành vi

- Trong form phòng, mỗi ảnh có ô chọn khu vực (Phòng ngủ, Bếp, Ban công, Phòng tắm, Tòa nhà, Xung quanh) và ô mô tả ≤ 120 ký tự.
- Gợi ý thứ tự: toàn cảnh có nắng, ban công, bếp, góc ngủ, phòng tắm, cửa sổ, tủ đồ, tòa nhà.
- Cảnh báo khi phòng có < 8 ảnh hoặc ảnh chưa nhãn (tính vào điểm hoàn thiện US-QLPHONG-01).
- Hệ thống lưu kích thước ảnh, tạo các cỡ 400/800/1200/2000px WebP.

## Tiêu chí chấp nhận

### AC-ANH-01.1

- **Given** ảnh có mô tả "Ban công nhìn ra hẻm, nắng sáng"
- **When** trang khách hiển thị ảnh
- **Then** `alt` của ảnh là đúng mô tả đó

### AC-ANH-01.2

- **Given** ảnh chưa có nhãn khu vực
- **When** trang tất cả ảnh hiển thị
- **Then** ảnh nằm cuối nhóm "Khác"

### AC-ANH-01.3

- **Given** quản lý tải ảnh cạnh dài 1000px
- **When** ảnh tải xong
- **Then** hiện cảnh báo "ảnh nhỏ, có thể mờ"

### AC-ANH-01.4

- **Given** phòng có 6 ảnh
- **When** quản lý mở form phòng
- **Then** có cảnh báo "Cần ít nhất 8 ảnh"

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Cạnh dài ảnh gửi lên máy chủ | ≤ 2400px | Kiểm thử tải ảnh 6000px |
| Thời gian tải 1 ảnh 4 MB lên (4G) | ≤ 5 s | Playwright, đo thời gian giữa hai mốc, 4G mô phỏng |

## Dữ liệu

- `room_photos`: thêm `category`, `caption`, `width`, `height`.

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-ANH-01.1 | — | Chưa có test |
| AC-ANH-01.2 | — | Chưa có test |
| AC-ANH-01.3 | — | Chưa có test |
| AC-ANH-01.4 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-ANH-01.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
