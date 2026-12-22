# US-PHONG-06 · Thẻ đặt lịch dính bên phải (máy tính)

> **Ghi chú rà soát 21/12/2026:** Code đã có bố cục 2 cột và thẻ dính trên máy tính. Chấp nhận cách hiện tại: chọn ngày trong thẻ rồi sang trang chọn giờ (không chọn giờ ngay trong thẻ). Story chỉ còn: thêm dòng "Tháng đầu ~X" và nút `Nhắn quản lý`.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang phòng](README.md) (`/p/[slug]`) | Khách | Trung bình | 6C | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách xem trên máy tính (thường là người đi làm, nhóm B) phải cuộn ngược tìm nút đặt lịch, dễ bỏ ngang.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ trang phòng → chọn giờ trên máy tính | bằng hoặc cao hơn trên điện thoại |

## User story

Là khách xem trên máy tính, tôi muốn thẻ giá và đặt lịch luôn ở bên phải khi cuộn, để đặt lúc nào cũng được mà không phải cuộn lại.

## Mô tả vấn đề (sản phẩm)

Trên máy tính trang đang là một cột hẹp giống điện thoại, nhiều khoảng trống, thanh dưới cố định không hợp màn rộng.

## Hành vi

- Từ 1128px: bố cục 2 cột, thẻ bên phải `position: sticky` (đã có). Thanh dưới ẩn ở ≥ 1128px (đã có).
- Thẻ gồm: giá (ưu đãi), ô chọn ngày xem; chọn ngày thì sang trang chọn giờ của ngày đó (đã có), dòng "Xem phòng miễn phí, chưa cần đặt cọc".
- **Còn thiếu:** dòng `Tháng đầu ~X` lấy từ kết quả mặc định của công cụ ước tính (US-PHONG-04). *(Công cụ ước tính đã bỏ theo yêu cầu chủ nhà; khi làm story này cần chốt có còn hiện dòng này không.)*
- **Còn thiếu:** nút `Nhắn quản lý` dạng ghost dưới thẻ.

## Tiêu chí chấp nhận

### AC-PHONG-06.1

- **Given** màn rộng 1280px
- **When** khách cuộn trang phòng
- **Then** thẻ đặt lịch dính bên phải và dừng trước chân trang

### AC-PHONG-06.2

- **Given** khách chọn Thứ 6 trong thẻ
- **When** bấm chọn ngày
- **Then** sang trang chọn giờ, đang chọn sẵn Thứ 6

### AC-PHONG-06.3

- **Given** màn rộng 1000px
- **When** khách mở trang phòng
- **Then** không có thẻ dính, dùng thanh dưới

### AC-PHONG-06.4

- **Given** màn rộng 1280px, phòng 201 đang có ưu đãi
- **When** khách xem thẻ đặt lịch
- **Then** có dòng "Tháng đầu ~" khớp số mặc định của công cụ ước tính US-PHONG-04 và nút `Nhắn quản lý`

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
| AC-PHONG-06.4 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-PHONG-06.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
