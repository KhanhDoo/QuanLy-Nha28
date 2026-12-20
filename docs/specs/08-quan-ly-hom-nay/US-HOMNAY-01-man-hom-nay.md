# US-HOMNAY-01 · Màn Hôm nay là màn mặc định

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Quản lý: Hôm nay](README.md) (`/quan-ly (tab đầu)`) | Quản lý | Cao | 6B | Nháp |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Quản lý quên gọi nhắc hoặc không ghi kết quả xem, làm vắng mặt tăng và mất dấu khách đang cân nhắc.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Lịch quên gọi nhắc | 0 |
| Tỉ lệ lịch có ghi kết quả xem trong ngày | 100% |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là quản lý, tôi muốn mở app là thấy ngay lịch xem hôm nay theo giờ và việc phải làm, để không bỏ sót khách.

## Mô tả vấn đề (sản phẩm)

"Việc cần làm" và "Lịch" đang tách rời; quản lý phải mở 2 nơi mới biết hôm nay có gì.

## Hành vi

- Đầu màn: "Thứ 5, 17/12 · 3 lịch xem hôm nay".
- Thứ tự khối: Cần làm ngay (US-HOMNAY-02) → Lịch hôm nay (dòng thời gian) → Ngày mai (rút gọn) → Cảnh báo lịch rảnh (US-HOMNAY-03) → Khách cần theo dõi (US-HOMNAY-04).
- Mỗi lịch hôm nay: giờ, phòng, tên khách, SĐT (bấm gọi), dự định ở (US-DATLICH-04), trạng thái gọi nhắc, nút ghi kết quả xem (Thích / Cân nhắc / Không thích / Vắng mặt).
- Ngày không có lịch: "Hôm nay không có lịch xem" + số giờ rảnh đang mở.

## Tiêu chí chấp nhận

### AC-HOMNAY-01.1

- **Given** quản lý đã đăng nhập
- **When** mở `/quan-ly`
- **Then** thấy tab Hôm nay với `aria-current=page`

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

Đặt mã AC vào tên test, ví dụ `test('AC-HOMNAY-01.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
