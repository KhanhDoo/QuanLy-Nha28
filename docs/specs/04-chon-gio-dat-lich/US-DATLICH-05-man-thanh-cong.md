# US-DATLICH-05 · Màn thành công "Điều gì xảy ra tiếp theo"

> **Ghi chú rà soát 21/12/2026:** Code đã đủ: `app/dat-lich/[id]/thanh-cong/page.tsx` có 4 nút Thêm vào lịch (.ics), Chỉ đường, Nhắn quản lý, Chia sẻ cho người đi cùng; khối "Điều gì xảy ra tiếp theo"; cảnh báo không chuyển tiền cọc trước; sự kiện `booking_confirmed` chỉ ghi 1 lần cho mỗi lịch (`once={b.id}`).
>
> **Cập nhật sau PR 37:** chủ nhà đã đổi màn đặt xong theo trạng thái: chờ xác nhận chỉ còn Nhắn quản lý; đã xác nhận có Chỉ đường, Nhắn quản lý; bỏ Thêm vào lịch, Chia sẻ và khối "Điều gì xảy ra tiếp theo". Các AC nói về 4 nút và khối đó không còn áp dụng.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Chọn giờ và đặt lịch xem](README.md) (`/p/[slug]/chon-gio, /dang-nhap, /dat-lich/[id]`) | Khách | Cao | 6A | Xong |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách đặt xong không biết bước tiếp theo, quên lịch hoặc không tìm được đường, gây vắng mặt.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ vắng mặt | ≤ 15% |
| Tỉ lệ khách bấm Thêm vào lịch | ≥ 30% |

## User story

Là khách vừa đặt xong, tôi muốn biết tiếp theo sẽ thế nào và có sẵn nút thêm vào lịch, chỉ đường, để đến đúng giờ đúng chỗ.

## Mô tả vấn đề (sản phẩm)

Màn thành công hiện báo đặt xong nhưng không nói quy trình sau đó (gọi nhắc, đến cổng gọi ai, cọc thế nào), dẫn tới vắng mặt hoặc hỏi lại.

## Hành vi

- Dấu tích + "Đã đặt lịch xem Phòng 201" + ngày giờ chữ lớn.
- Nút: `Thêm vào lịch` (.ics, đã có) · `Chỉ đường` · `Nhắn quản lý` · `Chia sẻ cho người đi cùng`.
- "Điều gì xảy ra tiếp theo": (1) quản lý gọi nhắc trước 1 giờ; (2) đến nơi gọi số quản lý; (3) ưng thì cọc 1 tháng, hợp đồng thường 1 năm; (4) mang CCCD khi ký hợp đồng.
- Cảnh báo an toàn: "Đừng chuyển tiền cọc trước khi xem phòng và ký hợp đồng."

## Tiêu chí chấp nhận

### AC-DATLICH-05.1

- **Given** khách vừa xác nhận
- **When** màn thành công hiện
- **Then** có 4 nút Thêm vào lịch, Chỉ đường, Nhắn quản lý, Chia sẻ và khối "Điều gì xảy ra tiếp theo"

### AC-DATLICH-05.2

- **Given** khách tải lại màn thành công 3 lần
- **When** sự kiện đo lường gửi
- **Then** `booking_confirmed` chỉ ghi 1 lần

### AC-DATLICH-05.3

- **Given** khách mở link màn thành công từ Telegram ngày hôm sau
- **When** trang tải
- **Then** vẫn hiện đúng lịch

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| JS phía khách | ≤ 5 KB ngoài khung chung | Báo cáo dung lượng `next build` (First Load JS) |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-DATLICH-05.1 | — | Không làm (chủ nhà bỏ 21/12/2026) |
| AC-DATLICH-05.2 | — | Chưa có test |
| AC-DATLICH-05.3 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-DATLICH-05.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
