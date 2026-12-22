# US-CHU-01 · Thanh tóm tắt nhanh dưới ảnh bìa

> **Ghi chú rà soát 21/12/2026:** Code đã có dòng tóm tắt dưới ảnh bìa (số phòng trống, giá "từ", khu vực). Story chỉ còn: thêm "25 m²"; hết phòng thì ghi "Đã kín phòng" (code đang vẫn hiện "Từ"); ví dụ giá sửa thành 6,5 tr (tháng đầu 4,5 tr) khi đang ưu đãi.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang chủ tòa nhà](README.md) (`/`) | Khách | Cao | 6A | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách từ bài đăng thoát ngay ở trang chủ vì không thấy giá và số phòng còn trống, nên lượt bấm link không thành lịch xem.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Lượt mở trang phòng từ trang chủ mỗi tuần | đếm theo tuần (số tuyệt đối) |
| Tỉ lệ trang chủ → mở trang phòng | ≥ 50% |

## User story

Là khách vừa bấm link từ bài đăng, tôi muốn thấy ngay số phòng còn trống, diện tích và giá thấp nhất, để biết có đáng xem tiếp không.

## Mô tả vấn đề (sản phẩm)

Dòng tóm tắt dưới ảnh bìa đã có (số phòng trống, giá "từ", khu vực). Còn thiếu hai chỗ: dòng chưa ghi diện tích, và khi không còn phòng trống thì code vẫn hiện "Từ …" thay vì báo đã kín phòng.

## Hành vi

- Ngay dưới ảnh bìa hiện một dòng: `4 phòng trống · 25 m² · từ 6,5 tr/tháng (tháng đầu 4,5 tr) · Bình Trưng (Q2 cũ)`. Đã có, trừ phần diện tích.
- Số phòng trống đếm các phòng `status = trong` và `link_enabled = true` (đã có).
- Giá "từ" là giá thấp nhất trong các phòng còn trống. Đang có ưu đãi thì ghi thêm giá tháng đầu: phòng 203 giá 6,5 tr nên ghi "từ 6,5 tr", "tháng đầu 4,5 tr" (đã có).
- **Còn thiếu:** diện tích. Mọi phòng cùng diện tích thì ghi một số (`25 m²`), khác nhau thì ghi khoảng `22–25 m²`.
- **Còn thiếu:** hết phòng trống thì thay cả dòng bằng `Đã kín phòng · Để lại số để được báo khi có phòng` (link tới US-PHONG-08), không còn chữ "Từ".

## Tiêu chí chấp nhận

### AC-CHU-01.1

- **Given** trang chủ có ít nhất 1 phòng `trong` và link bật
- **When** khách mở `/` trên màn 390×844
- **Then** dòng tóm tắt (số phòng trống, diện tích, giá "từ", khu vực) nằm trọn trong màn đầu, không cần cuộn

### AC-CHU-01.2

- **Given** phòng 101 đang `trong`
- **When** quản lý đổi phòng 101 sang `da_thue`
- **Then** trong vòng 60 giây số phòng trống giảm 1 và giá "từ" tính lại

### AC-CHU-01.3

- **Given** có phòng `da_thue` hoặc `dang_sua` với giá thấp hơn các phòng trống
- **When** khách mở `/`
- **Then** giá "từ" không lấy giá của các phòng đó

### AC-CHU-01.4

- **Given** không còn phòng `trong` nào
- **When** khách mở `/`
- **Then** hiện "Đã kín phòng · Để lại số để được báo khi có phòng" và không có chữ "từ … tr"

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Truy vấn thêm cho dòng tóm tắt | 0 | Đếm truy vấn Supabase trong log máy chủ cho một lượt tải trang |
| LCP trang chủ | ≤ 2,5 s | Vercel Speed Insights, p75 điện thoại, 28 ngày |
| Phần tử LCP | vẫn là ảnh bìa | Lighthouse CI, điện thoại, mạng 4G chậm mô phỏng |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-CHU-01.1 | — | Chưa có test |
| AC-CHU-01.2 | — | Chưa có test |
| AC-CHU-01.3 | — | Chưa có test |
| AC-CHU-01.4 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-CHU-01.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
