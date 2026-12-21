# US-KHACH-04 · So sánh hai phòng

> **Ghi chú rà soát 21/12/2026:** **Bỏ.** Chỉ có 2 loại phòng; thay bằng 1 câu so sánh trong FAQ (US-CHU-06).

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Tài khoản khách: lịch hẹn, yêu thích, chia sẻ](README.md) (`/lich-hen, /yeu-thich, /tai-khoan`) | Khách | Thấp | 6F | Bỏ |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách phân vân giữa tách bếp 7,5 tr và bếp trong phòng 6,5 tr thường hỏi lại hoặc trì hoãn.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ khách dùng so sánh → đặt lịch | đo, so với khách không dùng |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách phân vân giữa phòng tách bếp và bếp trong phòng, tôi muốn đặt hai phòng cạnh nhau, để thấy khác biệt và chênh lệch giá.

## Mô tả vấn đề (sản phẩm)

Khách phải mở hai tab và tự so.

## Hành vi

- Chọn 2 phòng từ Yêu thích → bảng: giá, ưu đãi, loại bếp, tầng, máy giặt, ban công, tổng tháng đầu, giờ trống gần nhất.
- Dòng khác nhau được tô nhẹ.

## Tiêu chí chấp nhận

### AC-KHACH-04.1

- **Given** khách chọn phòng 201 và 203 từ Yêu thích
- **When** bấm So sánh
- **Then** bảng có giá, ưu đãi, loại bếp, tầng, máy giặt, ban công, tổng tháng đầu, giờ gần nhất; dòng khác nhau được tô

### AC-KHACH-04.2

- **Given** bảng trên điện thoại
- **When** khách cuộn ngang
- **Then** cột tên dính bên trái

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Lượt gọi máy chủ thêm | 0 | DevTools Network |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-KHACH-04.1 | — | Chưa có test |
| AC-KHACH-04.2 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-KHACH-04.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
