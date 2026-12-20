# US-CHU-02 · Dải ưu đãi có hạn

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang chủ tòa nhà](README.md) (`/`) | Khách | Cao | 6A | Nháp |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Ưu đãi (giảm 500k × 3 tháng, cọc trước 15/1/2027) là đòn bẩy chính để lấp 4 phòng trước Tết, nhưng khách vào web không thấy nên không có lý do quyết sớm.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Số khách đặt cọc trước 15/1/2027 | 4/4 phòng |
| Tỉ lệ khách nhắc tới ưu đãi khi xem phòng | ≥ 50% (quản lý hỏi và ghi) |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là chủ nhà, tôi muốn hiện ưu đãi (giảm 500k/tháng trong 3 tháng đầu cho khách cọc trước 15/1/2027) trên web, để khách thấy lý do đặt sớm và nội dung khớp với bài đăng.

## Mô tả vấn đề (sản phẩm)

Ưu đãi hiện chỉ có trong bài đăng mạng xã hội. Khách vào web không thấy, hoặc sau hạn bài cũ vẫn còn mà web không nói gì, gây hiểu lầm.

## Hành vi

- Chủ nhà tạo ưu đãi trong trang quản lý: số tiền giảm/tháng, số tháng áp dụng, hạn cọc, áp dụng cho cả tòa hoặc từng phòng (xem US-QLPHONG-02).
- Trang chủ hiện dải ngang dưới thanh tóm tắt: `Giảm 500.000 ₫/tháng trong 3 tháng đầu · cọc trước 15/1/2027`.
- Bấm dải mở sheet điều kiện chi tiết.
- Qua 23:59 ngày hết hạn (giờ Việt Nam) dải tự ẩn, không cần ai tắt.

## Tiêu chí chấp nhận

### AC-CHU-02.1

- **Given** ưu đãi cả tòa hạn 15/1/2027 đang bật
- **When** khách mở `/` ngày 15/1/2027 lúc 23:59
- **Then** dải ưu đãi hiện đúng số tiền, số tháng và hạn

### AC-CHU-02.2

- **Given** ưu đãi hạn 15/1/2027
- **When** khách mở bất kỳ trang nào lúc 00:00 ngày 16/1/2027 (giờ Việt Nam)
- **Then** không còn dải hay giá ưu đãi

### AC-CHU-02.3

- **Given** ưu đãi chỉ áp dụng phòng 201
- **When** khách mở `/`
- **Then** dải ghi "Ưu đãi cho phòng 201" thay vì cả tòa

### AC-CHU-02.4

- **Given** dải ưu đãi đang hiện
- **When** kiểm tra tương phản ở chế độ sáng và tối
- **Then** tỉ lệ ≥ 4,5:1 và trình đọc màn hình đọc được toàn bộ nội dung

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Độ trễ ẩn dải sau hạn | ≤ 60 s | Kiểm thử với đồng hồ giả lập |
| JS thêm phía khách | 0 KB | Báo cáo dung lượng `next build` (First Load JS) |

## Dữ liệu

- Bảng mới `promotions` (xem specs/README.md mục Dữ liệu).

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-CHU-02.1 | — | Chưa có test |
| AC-CHU-02.2 | — | Chưa có test |
| AC-CHU-02.3 | — | Chưa có test |
| AC-CHU-02.4 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-CHU-02.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
