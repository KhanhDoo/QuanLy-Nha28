# US-DANHGIA-02 · Đánh giá của người đang thuê

> **Ghi chú rà soát 21/12/2026:** **Hoãn.** Làm lại khi có ≥ 10 buổi xem thật (cùng gói đánh giá 6E). Khi làm thì gộp đánh giá cả tòa.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Đánh giá](README.md) (`/p/[slug] (mục đánh giá), /danh-gia/[bookingId]`) | Khách + Quản lý | Thấp | 6E | Hoãn |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách gia đình cần biết ở lâu dài thế nào; chỉ ấn tượng buổi xem thì chưa đủ để họ ký hợp đồng 1 năm.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Số đánh giá ở thật | ≥ 2 trong quý 1/2027 |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là người đang ở Nhà 28 từ 1 tháng trở lên, tôi muốn đánh giá việc ở thật (yên tĩnh, an ninh), để khách sau biết sống ở đây thế nào.

## Mô tả vấn đề (sản phẩm)

Đánh giá buổi xem chỉ nói về ấn tượng đầu; khách gia đình cần biết thực tế ở lâu dài.

## Hành vi

- Quản lý gắn cờ "đang thuê" và ngày vào ở cho khách.
- Sau 30 ngày gửi lời mời; thêm hạng mục Yên tĩnh, An ninh.
- Đánh giá có huy hiệu "Đang ở tại Nhà 28".

## Tiêu chí chấp nhận

### AC-DANHGIA-02.1

- **Given** khách có cờ đang thuê từ 20 ngày
- **When** mở form đánh giá ở thật
- **Then** không được phép

### AC-DANHGIA-02.2

- **Given** khách đang thuê 30 ngày
- **When** gửi đánh giá
- **Then** đánh giá có huy hiệu "Đang ở tại Nhà 28"

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Như US-DANHGIA-01 | — | — |

## Dữ liệu

- `customers`: thêm `is_tenant`, `tenant_since`.

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-DANHGIA-02.1 | — | Chưa có test |
| AC-DANHGIA-02.2 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-DANHGIA-02.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
