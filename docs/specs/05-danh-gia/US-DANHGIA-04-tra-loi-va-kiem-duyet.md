# US-DANHGIA-04 · Chủ nhà trả lời và kiểm duyệt đánh giá

> **Ghi chú rà soát 21/12/2026:** **Hoãn.** Làm lại khi có ≥ 10 buổi xem thật (cùng gói đánh giá 6E).

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Đánh giá](README.md) (`/p/[slug] (mục đánh giá), /danh-gia/[bookingId]`) | Khách + Quản lý | Trung bình | 6E | Hoãn |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Một đánh giá xấu không được trả lời hoặc nội dung lộ thông tin cá nhân sẽ làm hại uy tín tòa nhà lâu dài.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ đánh giá được chủ nhà trả lời | 100% trong 48 giờ |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là chủ nhà, tôi muốn trả lời công khai đánh giá và ẩn đánh giá vi phạm (lộ SĐT, xúc phạm), để giữ trang sạch mà vẫn công bằng.

## Mô tả vấn đề (sản phẩm)

Không có công cụ quản lý đánh giá.

## Hành vi

- Đánh giá có số điện thoại, link, lời lẽ xúc phạm tự vào trạng thái chờ duyệt.
- Chủ nhà duyệt/ẩn kèm lý do; mọi thao tác ghi `audit_log`.
- Mỗi đánh giá chủ nhà trả lời 1 lần, sửa được.

## Tiêu chí chấp nhận

### AC-DANHGIA-04.1

- **Given** đánh giá chứa số điện thoại
- **When** khách gửi
- **Then** đánh giá ở trạng thái chờ duyệt

### AC-DANHGIA-04.2

- **Given** chủ nhà ẩn một đánh giá
- **When** chọn lý do
- **Then** chỉ chọn được lý do vi phạm, có bản ghi `audit_log`, khách được báo

### AC-DANHGIA-04.3

- **Given** chủ nhà đã trả lời
- **When** trả lời lần nữa
- **Then** chỉ sửa được câu trả lời cũ

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Huy hiệu chờ duyệt trên Việc cần làm | cập nhật ≤ 60 s | Kiểm thử tay |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-DANHGIA-04.1 | — | Chưa có test |
| AC-DANHGIA-04.2 | — | Chưa có test |
| AC-DANHGIA-04.3 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-DANHGIA-04.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
