# US-LICH-01 · Lịch theo phòng: "mở tới ngày nào"

> **Ghi chú rà soát 21/12/2026:** **Hoãn.** Chip "mở tới dd/mm" đã có; 4 phòng chưa cần lưới lịch theo phòng.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Quản lý: Lịch](README.md) (`/quan-ly/lich`) | Quản lý | Cao | 6B | Hoãn |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Chủ nhà không biết phòng nào sắp hết giờ xem, nên lịch rảnh bị đứt quãng đúng lúc đang chạy quảng cáo.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Số phòng trống mở lịch < 3 ngày tới | 0 mỗi sáng |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là quản lý, tôi muốn thấy trên một màn mỗi phòng đã mở giờ rảnh tới ngày nào và ngày nào đã có lịch, để biết phòng nào cần mở thêm.

## Mô tả vấn đề (sản phẩm)

Lịch tháng hiện gộp mọi phòng; không nhìn ra phòng nào mở tới đâu.

## Hành vi

- Nút chuyển chế độ: Tháng · Theo phòng.
- Theo phòng: mỗi phòng một hàng, cột là 14 ngày tới. Ô có giờ rảnh tô nhạt, ô có lịch đặt tô đậm kèm số, cuối hàng ghi "Mở tới 24/12".
- Phòng mở < 3 ngày: chữ cảnh báo. Phòng đã thuê/đang sửa: mờ, xếp cuối.
- Ô hôm nay viền màu nhấn.
- Bấm ô mở sheet ngày đó của phòng đó (US-LICH-02).

## Tiêu chí chấp nhận

### AC-LICH-01.1

- **Given** 4 phòng, phòng 201 mở giờ rảnh tới 24/12
- **When** quản lý chọn chế độ Theo phòng
- **Then** hàng phòng 201 ghi "Mở tới 24/12"

### AC-LICH-01.2

- **Given** phòng 203 chỉ mở tới 2 ngày tới
- **When** quản lý xem
- **Then** hàng phòng 203 có chữ cảnh báo

### AC-LICH-01.3

- **Given** màn 390px
- **When** quản lý cuộn ngang
- **Then** cột tên phòng dính bên trái

### AC-LICH-01.4

- **Given** trình đọc màn hình đọc một ô
- **When** focus vào ô
- **Then** đọc "Phòng 201, thứ 6 19/12, 3 giờ rảnh, 1 lịch"

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Số truy vấn cho 14 ngày × mọi phòng | 1 | Đếm truy vấn Supabase trong log máy chủ cho một lượt tải trang |
| Thời gian render | ≤ 300 ms | Playwright, đo thời gian giữa hai mốc, 4G mô phỏng |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-LICH-01.1 | — | Chưa có test |
| AC-LICH-01.2 | — | Chưa có test |
| AC-LICH-01.3 | — | Chưa có test |
| AC-LICH-01.4 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-LICH-01.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
