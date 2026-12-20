# US-PHONG-09 · Phòng khác và báo sai thông tin

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang phòng](README.md) (`/p/[slug]`) | Khách | Thấp | 6F | Nháp |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách xem xong một phòng không hợp thì rời đi, trong khi phòng khác cùng tòa có thể hợp hơn. Thông tin sai không ai báo nên tiếp tục gây hiểu lầm.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ trang phòng → mở phòng khác | ≥ 10% |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách xem xong một phòng, tôi muốn thấy các phòng khác cùng tòa và báo được nếu thông tin sai, để so sánh và giúp chủ nhà sửa.

## Mô tả vấn đề (sản phẩm)

Trang phòng là ngõ cụt: không dẫn sang phòng khác, không có cách báo sai.

## Hành vi

- Cuối trang: "Phòng khác ở Nhà 28" với thẻ US-CHU-03 của các phòng còn trống khác.
- Link nhỏ "Thông tin chưa đúng? Báo cho chúng tôi" mở form nhắn tin (US hiện có `/nhan-tin`) với chủ đề có sẵn.

## Tiêu chí chấp nhận

### AC-PHONG-09.1

- **Given** khách ở trang phòng 201 và còn 3 phòng trống khác
- **When** cuộn tới cuối
- **Then** thấy tối đa 3 thẻ phòng khác, không có phòng 201

### AC-PHONG-09.2

- **Given** khách bấm "Thông tin chưa đúng?" và gửi
- **When** quản lý mở tin nhắn
- **Then** tin có nhãn "Báo sai thông tin"

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Truy vấn thêm | 0 | Đếm truy vấn Supabase trong log máy chủ cho một lượt tải trang |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-PHONG-09.1 | — | Chưa có test |
| AC-PHONG-09.2 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-PHONG-09.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
