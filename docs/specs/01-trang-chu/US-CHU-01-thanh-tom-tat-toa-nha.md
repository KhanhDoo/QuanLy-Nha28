# US-CHU-01 · Thanh tóm tắt nhanh dưới ảnh bìa

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang chủ tòa nhà](README.md) (`/`) | Khách | Cao | 6A | Nháp |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách từ bài đăng thoát ngay ở trang chủ vì không thấy giá và số phòng còn trống, nên lượt bấm link không thành lịch xem.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ thoát trang chủ (rời trang trong 10 giây) | giảm 20% so với nền |
| Tỉ lệ trang chủ → mở trang phòng | ≥ 50% |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách vừa bấm link từ bài đăng, tôi muốn thấy ngay số phòng còn trống, diện tích và giá thấp nhất, để biết có đáng xem tiếp không.

## Mô tả vấn đề (sản phẩm)

Ảnh bìa hiện chỉ có tên tòa nhà và khu vực. Khách phải cuộn xuống tận danh sách phòng mới biết giá, nhiều người thoát trước khi tới đó.

## Hành vi

- Ngay dưới ảnh bìa hiện một dòng: `4 phòng trống · 25 m² · từ 6,5 tr/tháng · Bình Trưng (Q2 cũ)`.
- Số phòng trống đếm các phòng `status = trong` và `link_enabled = true`.
- Giá "từ" là giá thấp nhất trong các phòng còn trống. Có ưu đãi đang chạy thì ghi giá sau ưu đãi kèm chữ "3 tháng đầu".
- Diện tích: nếu mọi phòng cùng diện tích thì ghi một số, khác nhau thì ghi khoảng `22–25 m²`.
- Hết phòng trống: thay bằng `Đã kín phòng · Để lại số để được báo khi có phòng` (link tới US-PHONG-08).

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
