# US-HOMNAY-01 · Màn Việc cần làm là màn mặc định

> **Ghi chú rà soát 21/12/2026:** Code đã có tab "Việc cần làm" là màn mặc định với lịch hôm nay. Giữ tên tab "Việc cần làm" (không đổi thành "Hôm nay"). Story chỉ còn: nút ghi kết quả xem ngay trên thẻ lịch và mục "Ngày mai".

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Quản lý: Việc cần làm](README.md) (`/quan-ly (tab đầu)`) | Quản lý | Cao | 6B | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Quản lý quên gọi nhắc hoặc không ghi kết quả xem, làm vắng mặt tăng và mất dấu khách đang cân nhắc.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Lịch quên gọi nhắc | 0 |
| Tỉ lệ lịch có ghi kết quả xem trong ngày | 100% |

## User story

Là quản lý, tôi muốn mở app là thấy ngay lịch xem hôm nay theo giờ và việc phải làm, để không bỏ sót khách.

## Mô tả vấn đề (sản phẩm)

Màn "Việc cần làm" đã là màn mặc định và có lịch hôm nay. Còn thiếu: muốn ghi kết quả xem phải mở trang chi tiết từng lịch; không thấy trước lịch ngày mai để gọi nhắc từ tối hôm trước.

## Hành vi

- Tab đầu tên "Việc cần làm" (đã có). Đầu màn: "Thứ 5, 17/12 · 3 lịch xem hôm nay".
- Thứ tự khối: Cần làm ngay (US-HOMNAY-02) → Lịch hôm nay (dòng thời gian) → Ngày mai (rút gọn) → Cảnh báo lịch rảnh (US-HOMNAY-03) → Khách cần theo dõi (US-HOMNAY-04).
- Mỗi lịch hôm nay: giờ, phòng, tên khách, SĐT (bấm gọi), ghi chú của khách, trạng thái gọi nhắc (đã có).
- **Còn thiếu:** nút ghi kết quả xem ngay trên thẻ (Thích / Cân nhắc / Không thích / Vắng mặt), không phải mở trang chi tiết.
- **Còn thiếu:** mục "Ngày mai" rút gọn: giờ, phòng, tên khách.
- Ngày không có lịch: "Hôm nay không có lịch xem" + số giờ rảnh đang mở.

## Tiêu chí chấp nhận

### AC-HOMNAY-01.1

- **Given** quản lý đã đăng nhập
- **When** mở `/quan-ly`
- **Then** thấy tab Việc cần làm với `aria-current=page`

### AC-HOMNAY-01.2

- **Given** hôm nay có 3 lịch
- **When** quản lý xem
- **Then** đầu màn ghi "3 lịch xem hôm nay" và 3 dòng theo giờ

### AC-HOMNAY-01.3

- **Given** lịch 17:00 đã xem xong
- **When** quản lý bấm `Thích` trên thẻ
- **Then** kết quả được lưu, không phải mở trang chi tiết

### AC-HOMNAY-01.4

- **Given** hôm nay không có lịch
- **When** quản lý xem
- **Then** thấy "Hôm nay không có lịch xem" và số giờ rảnh đang mở

### AC-HOMNAY-01.5

- **Given** ngày mai có 2 lịch xem
- **When** quản lý mở Việc cần làm
- **Then** mục "Ngày mai" hiện 2 dòng rút gọn (giờ, phòng, tên khách)

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Thời gian tải màn trên 4G | ≤ 1,5 s | Playwright, đo thời gian giữa hai mốc, 4G mô phỏng |
| Số truy vấn | 1 truy vấn gộp | Đếm truy vấn Supabase trong log máy chủ cho một lượt tải trang |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-HOMNAY-01.1 | — | Chưa có test |
| AC-HOMNAY-01.2 | — | Chưa có test |
| AC-HOMNAY-01.3 | — | Chưa có test |
| AC-HOMNAY-01.4 | — | Chưa có test |
| AC-HOMNAY-01.5 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-HOMNAY-01.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
