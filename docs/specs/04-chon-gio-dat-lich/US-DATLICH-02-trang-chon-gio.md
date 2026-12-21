# US-DATLICH-02 · Trang chọn giờ chia buổi

> **Ghi chú rà soát 21/12/2026:** Code đã đủ: `app/p/[slug]/chon-gio/page.tsx` có ảnh, tên, giá ở đầu trang; giờ chia Sáng / Chiều / Tối; ghi chú "Mỗi buổi xem 60 phút · Giờ Việt Nam"; hết giờ thì có nút `Nhắn quản lý để hẹn giờ khác`. Phần "Báo tôi khi có giờ mới" chuyển sang [US-PHONG-08](../02-trang-phong/US-PHONG-08-phong-khong-dat-duoc.md).

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Chọn giờ và đặt lịch xem](README.md) (`/p/[slug]/chon-gio, /dang-nhap, /dat-lich/[id]`) | Khách | Trung bình | 6A | Xong |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Danh sách giờ dài làm khách khó chọn, nhất là người đi làm chỉ rảnh buổi tối.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ mở trang chọn giờ → giữ chỗ | ≥ 60% |

## User story

Là khách muốn xem hết các giờ, tôi muốn giờ được chia Sáng / Chiều / Tối và vẫn thấy mình đang đặt phòng nào, để chọn nhanh mà không lạc.

## Mô tả vấn đề (sản phẩm)

Trang chọn giờ hiện là danh sách dài, không có ảnh/giá phòng ở đầu.

## Hành vi

- Đầu trang: ảnh nhỏ + tên phòng + giá.
- Dải ngày như US-DATLICH-01; lưới giờ chia Sáng (trước 12:00), Chiều (12:00–17:59), Tối (từ 18:00).
- Ghi chú: "Mỗi buổi xem 60 phút · Giờ Việt Nam".
- Không còn giờ nào: `Nhắn quản lý để hẹn giờ khác`. Nút `Báo tôi khi có giờ mới` làm ở US-PHONG-08.

## Tiêu chí chấp nhận

### AC-DATLICH-02.1

- **Given** ngày đang chọn chỉ có giờ buổi tối
- **When** trang hiển thị
- **Then** không có tiêu đề Sáng và Chiều

### AC-DATLICH-02.2

- **Given** trang hiển thị trên điện thoại
- **When** đo nút giờ
- **Then** cao ≥ 44px và cách nhau ≥ 8px

### AC-DATLICH-02.3

- **Given** không còn giờ nào trong 7 ngày
- **When** khách mở trang
- **Then** thấy `Nhắn quản lý để hẹn giờ khác`

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| LCP | ≤ 2,0 s | Vercel Speed Insights, p75 điện thoại, 28 ngày |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-DATLICH-02.1 | — | Chưa có test |
| AC-DATLICH-02.2 | — | Chưa có test |
| AC-DATLICH-02.3 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-DATLICH-02.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
