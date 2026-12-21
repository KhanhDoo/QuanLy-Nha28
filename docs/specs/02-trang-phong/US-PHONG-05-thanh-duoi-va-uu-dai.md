# US-PHONG-05 · Thanh dưới hiện giá ưu đãi và giờ xem gần nhất

> **Ghi chú rà soát 21/12/2026:** Code đã có thanh dưới với giá ưu đãi, giá gốc gạch ngang, giờ trống gần nhất và khối Ưu đãi. Việc còn lại: viết test theo mã AC rồi đánh `Xong`.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang phòng](README.md) (`/p/[slug]`) | Khách | Cao | 6A | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Thanh dưới là nút hành động duy nhất luôn thấy trên điện thoại, nhưng không nói giá ưu đãi hay bao giờ xem được nên không thúc khách bấm.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Lượt mở trang chọn giờ (`slot_picker_viewed`) mỗi tuần | đếm theo tuần (số tuyệt đối) |

## User story

Là khách trên điện thoại, tôi muốn thanh dưới cho thấy giá thật phải trả và giờ xem gần nhất, để bấm đặt ngay khi thấy hợp.

## Mô tả vấn đề (sản phẩm)

Thanh dưới hiện có giá gốc và "Cọc 1 tháng". Không thấy ưu đãi, không biết bao giờ xem được.

## Hành vi

- Trái: giá ưu đãi đậm + giá gốc gạch ngang + dòng phụ `Giờ trống gần nhất: Thứ 6, 17:00`.
- Không có giờ trống trong 7 ngày: dòng phụ `Chưa mở giờ xem tuần này`, nút đổi thành `Nhắn quản lý`.
- Phải: nút `Chọn giờ xem`; đã có lịch thì `Xem lịch của bạn` (giữ như hiện tại).
- Trên trang phòng, khối Ưu đãi (nền `--surface-note`) ghi điều kiện và hạn, nằm sau điểm nổi bật.
- Chiều cao thanh 80px + `env(safe-area-inset-bottom)`.

## Tiêu chí chấp nhận

### AC-PHONG-05.1

- **Given** phòng có giờ trống gần nhất thứ 6 17:00 và ưu đãi
- **When** khách mở trang phòng trên điện thoại
- **Then** thanh dưới hiện giá ưu đãi, giá gốc gạch ngang và "Giờ trống gần nhất: Thứ 6, 17:00"

### AC-PHONG-05.2

- **Given** phòng không có giờ trống trong 7 ngày
- **When** khách mở trang phòng
- **Then** dòng phụ là "Chưa mở giờ xem tuần này" và nút là `Nhắn quản lý`

### AC-PHONG-05.3

- **Given** khách cuộn tới cuối trang
- **When** thanh dưới đang hiện
- **Then** nội dung cuối không bị thanh che

### AC-PHONG-05.4

- **Given** khách dùng Tab đi qua các nút trong trang
- **When** phần tử focus ở cuối màn
- **Then** phần tử đó không bị thanh dưới che

### AC-PHONG-05.5

- **Given** giờ trống sớm nhất cách hiện tại 3 giờ
- **When** tính giờ gần nhất
- **Then** giờ đó bị bỏ qua (dưới 4 giờ, BR-10)

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Truy vấn thêm | 0 (dùng chung US-DATLICH-01) | Đếm truy vấn Supabase trong log máy chủ cho một lượt tải trang |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-PHONG-05.1 | — | Chưa có test |
| AC-PHONG-05.2 | — | Chưa có test |
| AC-PHONG-05.3 | — | Chưa có test |
| AC-PHONG-05.4 | — | Chưa có test |
| AC-PHONG-05.5 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-PHONG-05.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
