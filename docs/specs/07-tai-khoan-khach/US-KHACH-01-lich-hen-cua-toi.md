# US-KHACH-01 · Lịch hẹn của tôi: Sắp tới / Đã qua

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Tài khoản khách: lịch hẹn, yêu thích, chia sẻ](README.md) (`/lich-hen, /yeu-thich, /tai-khoan`) | Khách | Trung bình | 6D | Nháp |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách muốn đổi giờ nhưng không tìm thấy cách, nên bỏ không đến thay vì đổi.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ vắng mặt | ≤ 15% |
| Tỉ lệ đổi lịch tự làm trên web / tổng đổi lịch | ≥ 70% |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách, tôi muốn thấy các lịch sắp tới và đã qua với nút đổi, huỷ, chỉ đường, viết đánh giá, để tự xử lý mà không phải nhắn.

## Mô tả vấn đề (sản phẩm)

Danh sách lịch hiện không tách sắp tới/đã qua và chưa có lối vào đánh giá.

## Hành vi

- Hai tab Sắp tới / Đã qua.
- Thẻ: ảnh phòng, ngày giờ, trạng thái (Đang giữ / Đã đặt / Chờ chủ nhà xác nhận / Đã huỷ / Đã xem), nút Đổi · Huỷ · Chỉ đường · Nhắn tin; đã xem thì `Viết đánh giá`.

## Tiêu chí chấp nhận

### AC-KHACH-01.1

- **Given** khách có 1 lịch sắp tới và 2 lịch đã xem
- **When** mở `/lich-hen`
- **Then** tab Sắp tới có 1 thẻ, tab Đã qua có 2 thẻ với nút `Viết đánh giá`

### AC-KHACH-01.2

- **Given** lịch còn 90 phút
- **When** khách xem thẻ
- **Then** nút Đổi/Huỷ thay bằng Gọi/Nhắn quản lý

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Số truy vấn | 1 | Đếm truy vấn Supabase trong log máy chủ cho một lượt tải trang |
| LCP | ≤ 2,0 s | Vercel Speed Insights, p75 điện thoại, 28 ngày |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-KHACH-01.1 | — | Chưa có test |
| AC-KHACH-01.2 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-KHACH-01.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
