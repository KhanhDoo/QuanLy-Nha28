# US-DATLICH-04 · Màn xác nhận có dự định ở và chính sách huỷ

> **Ghi chú rà soát 21/12/2026:** Code đã có đồng hồ giữ chỗ, khối giờ hẹn, thẻ phòng và chính sách đổi/huỷ. Story chỉ còn: báo "Lịch của bạn cần chủ nhà xác nhận" ngay trên màn xác nhận (BR-26); lỗi SĐT hiện đúng dưới ô. Số người, trẻ em, ngày muốn vào ở ghi trong ô ghi chú, không thêm cột vào `bookings`; bỏ AC-DATLICH-04.3 (cảnh báo khi nhập 3 người lớn, cần trường riêng).
>
> **Cập nhật sau PR 37:** form xác nhận đã bỏ ô Số người đi xem.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Chọn giờ và đặt lịch xem](README.md) (`/p/[slug]/chon-gio, /dang-nhap, /dat-lich/[id]`) | Khách | Cao | 6A | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Quản lý phải gọi hỏi lại số người, ngày vào ở; khách không biết chính sách huỷ nên huỷ muộn hoặc không đến.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ vắng mặt | ≤ 15% |
| Tỉ lệ huỷ muộn | ≤ 10% |
| Cuộc gọi hỏi thông tin trước buổi xem | đếm tay theo tuần |

## User story

Là khách, tôi muốn xem lại giờ hẹn, điền thông tin ngắn và biết rõ chính sách đổi/huỷ trước khi bấm xác nhận, để yên tâm và không bị bất ngờ.

## Mô tả vấn đề (sản phẩm)

Màn xác nhận đã có chính sách huỷ và ô ghi chú. Còn hai chỗ: khách từng vắng mặt chỉ biết lịch cần chủ nhà xác nhận sau khi bấm; lỗi thiếu SĐT không hiện ngay dưới ô SĐT.

## Hành vi

- Đồng hồ giữ chỗ 15 phút dạng pill; chỉ đổi màu cảnh báo khi < 3 phút (đã có).
- Khối "Chuyến xem của bạn": ngày, giờ, nút `Sửa` (đã có).
- Thông tin: họ tên, SĐT (điền sẵn), ghi chú. Ô ghi chú có gợi ý "Mấy người sẽ ở, có trẻ em không, muốn vào ở từ ngày nào" để quản lý đọc; không thêm cột vào `bookings`.
- Thẻ phòng (ảnh, tên, giá) + chính sách: "Đổi hoặc huỷ miễn phí trước giờ xem 2 tiếng. Tối đa 2 lần đổi." (đã có).
- **Còn thiếu:** khách từng vắng mặt (BR-26): trên màn xác nhận, trước khi bấm, ghi "Lịch của bạn cần chủ nhà xác nhận" thay cho câu chốt luôn.
- **Còn thiếu:** thiếu hoặc sai SĐT thì lỗi hiện dưới ô SĐT và focus nhảy tới ô đó.

## Tiêu chí chấp nhận

### AC-DATLICH-04.1

- **Given** khách ở màn xác nhận, giữ chỗ còn 5 phút
- **When** đồng hồ chạy
- **Then** pill màu thường; còn dưới 3 phút thì đổi màu cảnh báo

### AC-DATLICH-04.2

- **Given** khách bấm xác nhận khi thiếu SĐT
- **When** form gửi
- **Then** lỗi hiện dưới ô SĐT, focus nhảy tới ô đó

### AC-DATLICH-04.4

- **Given** khách từng vắng mặt
- **When** mở màn xác nhận
- **Then** ghi "Lịch của bạn cần chủ nhà xác nhận"

### AC-DATLICH-04.5

- **Given** khách ghi "2 người ở, vào ở từ 01/01/2027" trong ô ghi chú và xác nhận xong
- **When** quản lý mở chi tiết lịch
- **Then** thấy nguyên ghi chú đó

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Thời gian xử lý xác nhận | ≤ 800 ms p75 | Log máy chủ |

## Dữ liệu

- Không thêm cột vào `bookings`. Dự định ở nằm trong ghi chú của lịch.

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-DATLICH-04.1 | — | Chưa có test |
| AC-DATLICH-04.2 | — | Chưa có test |
| AC-DATLICH-04.4 | — | Chưa có test |
| AC-DATLICH-04.5 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-DATLICH-04.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
