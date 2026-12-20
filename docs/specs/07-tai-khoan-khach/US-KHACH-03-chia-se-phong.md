# US-KHACH-03 · Chia sẻ phòng cho người ở cùng

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Tài khoản khách: lịch hẹn, yêu thích, chia sẻ](README.md) (`/lich-hen, /yeu-thich, /tai-khoan`) | Khách | Thấp | 6F | Nháp |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Quyết định thuê thường do 2 người (vợ chồng, cặp đôi); người còn lại không xem được dễ phản đối hoặc kéo dài.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Số phiên mới từ `utm_source=share` | ≥ 10% tổng phiên |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách, tôi muốn gửi phòng cho vợ/chồng hoặc bạn ở cùng qua Zalo, Messenger, để cùng quyết định.

## Mô tả vấn đề (sản phẩm)

Nút chia sẻ hiện dùng Web Share; trên máy tính không có lựa chọn.

## Hành vi

- Điện thoại: Web Share API (đã có).
- Máy tính: sheet Sao chép link, Zalo, Messenger, Telegram.
- Link chia sẻ thêm `utm_source=share`.

## Tiêu chí chấp nhận

### AC-KHACH-03.1

- **Given** khách trên máy tính
- **When** bấm `Chia sẻ`
- **Then** sheet có Sao chép link, Zalo, Messenger, Telegram

### AC-KHACH-03.2

- **Given** link được sao chép
- **When** kiểm tra URL
- **Then** có `utm_source=share`

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| SDK Facebook/Zalo tải | 0 | DevTools Network |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-KHACH-03.1 | — | Chưa có test |
| AC-KHACH-03.2 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-KHACH-03.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
