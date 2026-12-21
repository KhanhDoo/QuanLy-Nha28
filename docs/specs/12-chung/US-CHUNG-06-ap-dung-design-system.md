# US-CHUNG-06 · Áp dụng design system 2.0 toàn site

> **Ghi chú rà soát 21/12/2026:** Một phần token đã vào code. Story chỉ còn: viết lại theo CSS hiện tại (đo lại trước khi làm) và đổi màu nhấn `--accent: #e31c5f` đang chú thích "màu nhấn kiểu Airbnb" (`app/globals.css`), trái quy tắc không dùng màu Airbnb.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Yêu cầu chung toàn site](README.md) (`mọi trang`) | Khách + Quản lý | Trung bình | 6A (bước 1), mọi đợt (bước 2, 3) | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Trang chủ, trang phòng và trang quản lý trông như ba sản phẩm khác nhau. Khách từ mạng xã hội khó nhận ra đây là cùng một nhà, và mỗi màn mới phải thiết kế lại từ đầu.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Màu và cỡ chữ ghi riêng ngoài token | 0 khi xong bước 3 |
| Màu hoặc chú thích lấy từ Airbnb trong CSS | 0 sau bước 1 |

## User story

Là khách vừa xem bài đăng của Nhà 28, tôi muốn mọi trang trên web nhìn cùng một kiểu và nút cần bấm luôn dễ thấy, để tin đây là đúng nhà và đặt lịch nhanh.

## Mô tả vấn đề (sản phẩm)

Đo trên CSS của website ngày 18/12/2026 (cần đo lại trên CSS hiện tại trước khi làm, vì code đã đổi sau ngày này):

- 13 cỡ chữ khác nhau, có cả 10px và 11px (mức tối thiểu là 12px cho nhãn).
- Trang chủ có bảng màu riêng (`--h-ink`, `--h-muted`, `--h-bg`, `--h-stone`, `--h-line`) và không có chế độ tối, trong khi trang phòng có.
- Chữ phụ trang chủ `#8a8a85` trên nền `#fbfaf7` chỉ đạt 3,32:1, dưới mức 4,5:1.
- Màu trạng thái trên thẻ phòng ghi thẳng mã `#22a06b`, `#c9892b`.
- `app/globals.css` có `--accent: #e31c5f` với chú thích "màu nhấn kiểu Airbnb" (tab đang chọn, hôm nay), trái quy tắc không dùng màu của Airbnb.

## Hành vi

Làm ba bước, mỗi bước phát hành riêng, không đổi chức năng:

1. **Token:** đổi `--accent` sang màu nhấn trong token của design system, bỏ chú thích "kiểu Airbnb"; chép nguyên `design-system/tokens.css` thành `app/tokens.css`, nạp ở đầu `app/globals.css`, bỏ khối `:root` cũ. Nút đặt lịch chính dùng `.btn-primary` mới.
2. **Trang khách:** trang chủ bỏ bộ `--h-*`, dùng token chung. Trang phòng, chọn giờ, xác nhận dùng `thanh-phan.css`.
3. **Trang quản lý:** dùng cùng thành phần, bỏ các class trùng (`.btn-sm`, `.pill-tabs`).

Story mới của đợt 6A viết thẳng bằng hệ 2.0, không chờ bước 2.

## Tiêu chí chấp nhận

### AC-CHUNG-06.1

- **Given** `app/tokens.css` sau bước 1
- **When** so với `design-system/tokens.css` bằng `cmp`
- **Then** hai file giống hệt nhau

### AC-CHUNG-06.2

- **Given** CSS thành phần của website sau bước 3, đã tách khỏi khối token
- **When** chạy `python kiem-tra.py <file css>`
- **Then** kết quả là `Đạt`

### AC-CHUNG-06.3

- **Given** trang `/`, `/p/[slug]` và `/p/[slug]/chon-gio`
- **When** mở ở 360px, 390px và 1280px, chế độ sáng và tối
- **Then** mỗi màn có đúng một nút nền vàng và không có thanh cuộn ngang

### AC-CHUNG-06.4

- **Given** khách đang đặt lịch
- **When** phát hành từng bước
- **Then** 3 luồng xem phòng, đặt lịch, huỷ lịch vẫn chạy như trước

### AC-CHUNG-06.5

- **Given** `app/globals.css` sau bước 1
- **When** tìm `#e31c5f` và chữ "Airbnb"
- **Then** không còn kết quả nào

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Dung lượng CSS toàn site, đã nén gzip | ≤ 7,5 KB sau bước 1 (trước: 7,0 KB); ≤ 7,0 KB sau bước 3 | File trong `.next/static/css` |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-CHUNG-06.1 | — | Chưa có test |
| AC-CHUNG-06.2 | — | Chưa có test |
| AC-CHUNG-06.3 | — | Chưa có test |
| AC-CHUNG-06.4 | — | Chưa có test |
| AC-CHUNG-06.5 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-CHUNG-06.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
