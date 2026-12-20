# US-PHONG-06 · Thẻ đặt lịch dính bên phải (máy tính)

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang phòng](README.md) (`/p/[slug]`) | Khách | Trung bình | 6C | Nháp |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách xem trên máy tính (thường là người đi làm, nhóm B) phải cuộn ngược tìm nút đặt lịch, dễ bỏ ngang.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ trang phòng → chọn giờ trên máy tính | bằng hoặc cao hơn trên điện thoại |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách xem trên máy tính, tôi muốn thẻ giá và đặt lịch luôn ở bên phải khi cuộn, để đặt lúc nào cũng được mà không phải cuộn lại.

## Mô tả vấn đề (sản phẩm)

Trên máy tính trang đang là một cột hẹp giống điện thoại, nhiều khoảng trống, thanh dưới cố định không hợp màn rộng.

## Hành vi

- Từ 1128px: bố cục 2 cột, nội dung 58% trái, thẻ 33% phải, `position: sticky; top: 96px`.
- Thẻ gồm: giá (ưu đãi), đánh giá rút gọn, ô chọn Ngày xem + Giờ (popover lịch), nút `Đặt lịch xem phòng`, dòng "Xem phòng miễn phí, chưa cần đặt cọc", bảng chi phí tóm tắt và tổng tháng đầu (US-PHONG-04).
- Nút `Nhắn quản lý` dạng ghost dưới thẻ.
- Thanh dưới ẩn ở ≥ 1128px.

## Tiêu chí chấp nhận

### AC-PHONG-06.1

- **Given** màn rộng 1280px
- **When** khách cuộn trang phòng
- **Then** thẻ đặt lịch dính bên phải và dừng trước chân trang

### AC-PHONG-06.2

- **Given** khách chọn Thứ 6 17:00 trong thẻ
- **When** bấm `Đặt lịch xem phòng`
- **Then** giữ đúng giờ Thứ 6 17:00

### AC-PHONG-06.3

- **Given** màn rộng 1000px
- **When** khách mở trang phòng
- **Then** không có thẻ dính, dùng thanh dưới

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| CLS khi thẻ bắt đầu dính | 0 | Lighthouse CI, điện thoại, mạng 4G chậm mô phỏng |
| JS cho hiệu ứng dính | 0 KB (CSS sticky) | Báo cáo dung lượng `next build` (First Load JS) |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-PHONG-06.1 | — | Chưa có test |
| AC-PHONG-06.2 | — | Chưa có test |
| AC-PHONG-06.3 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-PHONG-06.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
