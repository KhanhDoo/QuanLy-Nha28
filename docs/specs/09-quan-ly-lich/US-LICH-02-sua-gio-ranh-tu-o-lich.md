# US-LICH-02 · Sửa giờ rảnh ngay từ ô lịch

> **Ghi chú rà soát 21/12/2026:** Code đã có sheet sửa giờ rảnh với giờ chọn nhanh 09:00–19:00 (bản cũ ghi sai 08:00–20:00; giờ bắt đầu hợp lệ là 09:00–19:00). Story chỉ còn: bấm một ô lịch thì mở đúng phòng và ngày đó.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Quản lý: Lịch](README.md) (`/quan-ly/lich`) | Quản lý | Trung bình | 6B | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Mở thêm giờ mất nhiều bước nên quản lý ngại làm, giờ xem không đủ cho khách đi làm (tối, cuối tuần).

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Thời gian mở thêm giờ cho 1 phòng 7 ngày | ≤ 1 phút |
| Số giờ rảnh buổi tối và cuối tuần mỗi phòng/tuần | ≥ 6 |

## User story

Là quản lý, tôi muốn bấm vào một ngày của một phòng để thêm/bớt giờ rảnh ngay, để không phải đi qua trang Lịch rảnh riêng.

## Mô tả vấn đề (sản phẩm)

Sửa giờ rảnh đã làm được trong sheet, nhưng bấm một ô trên lịch chưa mở đúng phòng và ngày đó, quản lý phải chọn lại.

## Hành vi

- Sheet ngày: danh sách giờ rảnh, lịch đã đặt (tên khách, trạng thái), nút `Thêm giờ` (chọn nhanh 09:00…19:00, đúng giờ bắt đầu hợp lệ), xoá giờ chưa có lịch (đã có).
- Nút `Sao chép sang các ngày tới` (7 ngày).
- **Còn thiếu:** bấm ô của một phòng, một ngày trên lịch thì sheet mở đúng phòng và ngày đó.

## Tiêu chí chấp nhận

### AC-LICH-02.1

- **Given** quản lý không có quyền `can_edit_availability`
- **When** mở sheet một ngày
- **Then** không có nút sửa giờ

### AC-LICH-02.2

- **Given** giờ 17:00 đã có lịch đặt
- **When** quản lý thử xoá giờ 17:00
- **Then** không xoá được

### AC-LICH-02.3

- **Given** quản lý thêm giờ 18:00
- **When** lưu
- **Then** ô lịch cập nhật ngay và có bản ghi `audit_log`

### AC-LICH-02.4

- **Given** quản lý ở `/quan-ly/lich`
- **When** bấm ô ngày 20/12 của phòng 203
- **Then** sheet sửa giờ mở với phòng 203, ngày 20/12/2026; giờ chọn nhanh từ 09:00 tới 19:00

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Thời gian thêm/xoá giờ | ≤ 500 ms | Playwright, đo thời gian giữa hai mốc, 4G mô phỏng |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-LICH-02.1 | — | Chưa có test |
| AC-LICH-02.2 | — | Chưa có test |
| AC-LICH-02.3 | — | Chưa có test |
| AC-LICH-02.4 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-LICH-02.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
