# US-DANHGIA-01 · Mời và viết đánh giá buổi xem

> **Ghi chú rà soát 21/12/2026:** **Hoãn.** Làm lại khi có ≥ 10 buổi xem thật. Chưa có khách xem; chỉ tiêu "≥ 5 đánh giá trước 31/1" khó đạt. Khi làm thì gộp đánh giá cả tòa.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Đánh giá](README.md) (`/p/[slug] (mục đánh giá), /danh-gia/[bookingId]`) | Khách + Quản lý | Trung bình | 6E | Hoãn |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Tòa nhà mới chưa có bằng chứng xã hội; khách mới khó tin một nơi chưa ai nhận xét.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Số đánh giá đã đăng | ≥ 5 trước 31/1/2027 |
| Tỉ lệ khách đã xem viết đánh giá | ≥ 30% |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách vừa đi xem, tôi muốn chấm nhanh phòng có đúng như ảnh và quản lý có chu đáo không, để giúp người sau và góp ý cho chủ nhà.

## Mô tả vấn đề (sản phẩm)

Chưa có đánh giá nào nên khách mới khó tin một tòa nhà chưa ai biết.

## Hành vi

- 2 giờ sau khi quản lý ghi kết quả xem (khác `no_show`), gửi lời mời qua kênh khách đã đăng nhập (Telegram/email) + hiện ở Lịch hẹn của tôi.
- Form: sao tổng 1–5; hạng mục Đúng như ảnh/mô tả, Sạch sẽ, Vị trí, Quản lý, Giá trị; nhận xét 20–1000 ký tự.
- Mỗi lịch một đánh giá, hạn viết 14 ngày, sửa được trong 48 giờ.

## Tiêu chí chấp nhận

### AC-DANHGIA-01.1

- **Given** lịch có kết quả `liked`
- **When** 2 giờ sau khi quản lý ghi kết quả
- **Then** khách nhận lời mời đánh giá

### AC-DANHGIA-01.2

- **Given** khách không có lịch đã xem
- **When** mở `/danh-gia/<id>`
- **Then** nhận mã 403

### AC-DANHGIA-01.3

- **Given** khách đã gửi đánh giá 50 giờ trước
- **When** mở lại để sửa
- **Then** không sửa được (quá 48 giờ)

### AC-DANHGIA-01.4

- **Given** khách dùng bàn phím ở ô sao
- **When** bấm mũi tên phải 4 lần
- **Then** chọn 4 sao, đọc "4 trên 5 sao"

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| LCP trang viết đánh giá | ≤ 2,0 s | Vercel Speed Insights, p75 điện thoại, 28 ngày |

## Dữ liệu

- Bảng mới `reviews` (xem specs/README.md).

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-DANHGIA-01.1 | — | Chưa có test |
| AC-DANHGIA-01.2 | — | Chưa có test |
| AC-DANHGIA-01.3 | — | Chưa có test |
| AC-DANHGIA-01.4 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-DANHGIA-01.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
