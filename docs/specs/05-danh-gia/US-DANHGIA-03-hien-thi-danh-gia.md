# US-DANHGIA-03 · Hiển thị đánh giá

> **Ghi chú rà soát 21/12/2026:** **Hoãn.** Làm lại khi có ≥ 10 buổi xem thật (cùng gói đánh giá 6E). Khi làm thì gộp đánh giá cả tòa.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Đánh giá](README.md) (`/p/[slug] (mục đánh giá), /danh-gia/[bookingId]`) | Khách + Quản lý | Trung bình | 6E | Hoãn |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Có đánh giá mà không hiện đúng chỗ thì không tạo được niềm tin; hiện điểm khi quá ít đánh giá lại dễ gây nghi ngờ.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ trang phòng → chọn giờ ở phòng có ≥ 3 đánh giá | cao hơn phòng chưa có |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách, tôi muốn xem điểm trung bình và vài nhận xét gần nhất, để quyết định nhanh có tin nơi này không.

## Mô tả vấn đề (sản phẩm)

Chưa có khối đánh giá trên trang chủ hay trang phòng.

## Hành vi

- < 3 đánh giá: "Phòng mới · Chưa đủ đánh giá" + các nhận xét đã có, không hiện điểm trung bình.
- ≥ 3: điểm lớn + thanh điểm từng hạng mục + 6 nhận xét gần nhất (lưới 2 cột máy tính, trượt ngang điện thoại) + `Hiện tất cả N đánh giá` (sheet có tìm và sắp xếp).
- Trang phòng ưu tiên đánh giá của chính phòng, sau đó phòng cùng loại; trang chủ gộp cả tòa.
- Tên hiển thị dạng "Minh · tháng 12/2026".

## Tiêu chí chấp nhận

### AC-DANHGIA-03.1

- **Given** phòng có 2 đánh giá đã đăng
- **When** khách mở trang phòng
- **Then** hiện "Phòng mới · Chưa đủ đánh giá", không có điểm trung bình, JSON-LD không có `AggregateRating`

### AC-DANHGIA-03.2

- **Given** phòng có 10 đánh giá
- **When** khách mở trang phòng
- **Then** hiện điểm, thanh hạng mục, 6 nhận xét và `Hiện tất cả 10 đánh giá`

### AC-DANHGIA-03.3

- **Given** nhận xét dài 15 dòng
- **When** hiển thị
- **Then** cắt 4 dòng kèm `Hiện thêm`

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Đánh giá tải trong lượt đầu | ≤ 6 | DevTools Network |
| Thời gian truy vấn điểm | ≤ 50 ms | Log Supabase |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-DANHGIA-03.1 | — | Chưa có test |
| AC-DANHGIA-03.2 | — | Chưa có test |
| AC-DANHGIA-03.3 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-DANHGIA-03.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
