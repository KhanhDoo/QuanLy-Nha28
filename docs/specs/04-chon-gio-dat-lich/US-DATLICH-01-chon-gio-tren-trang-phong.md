# US-DATLICH-01 · Chọn giờ ngay trên trang phòng

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Chọn giờ và đặt lịch xem](README.md) (`/p/[slug]/chon-gio, /dang-nhap, /dat-lich/[id]`) | Khách | Cao | 6A | Nháp |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Mỗi bước thêm trước khi chọn giờ làm rơi khách; khách không biết có giờ trống hay không nên ngại bấm.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ trang phòng → giữ chỗ | tăng 25% so với nền |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách, tôi muốn thấy các giờ trống và bấm chọn ngay trên trang phòng, để đặt lịch ít bước nhất.

## Mô tả vấn đề (sản phẩm)

Khách phải bấm `Chọn giờ xem` sang trang khác mới biết có giờ nào trống. Một bước thêm là một chỗ khách bỏ đi.

## Hành vi

- Khối "Chọn giờ xem" trên trang phòng: dải 7 ngày (thứ + ngày + số giờ trống), ngày đầu có giờ được chọn sẵn.
- Dưới dải tối đa 6 nút giờ của ngày đang chọn + `Xem tất cả giờ` (sang US-DATLICH-02).
- Bấm giờ: đã đăng nhập thì tạo giữ chỗ và sang màn xác nhận; chưa đăng nhập thì sang đăng nhập rồi tự giữ đúng giờ đó.
- Giờ đang có người giữ hiện mờ (BR-08).

## Tiêu chí chấp nhận

### AC-DATLICH-01.1

- **Given** phòng có giờ trống trong 7 ngày
- **When** khách mở trang phòng
- **Then** ngày đầu có giờ được chọn sẵn và hiện tối đa 6 nút giờ

### AC-DATLICH-01.2

- **Given** khách đã đăng nhập
- **When** bấm giờ 17:00
- **Then** tạo giữ chỗ 15 phút và chuyển tới màn xác nhận

### AC-DATLICH-01.3

- **Given** khách chưa đăng nhập bấm giờ 17:00
- **When** đăng nhập xong
- **Then** tự giữ giờ 17:00 và tới màn xác nhận

### AC-DATLICH-01.4

- **Given** giờ 17:00 bị người khác chốt trong lúc khách đăng nhập
- **When** khách quay lại
- **Then** thấy "Giờ này vừa có người chọn" và 3 giờ gần nhất

### AC-DATLICH-01.5

- **Given** trình đọc màn hình bật
- **When** focus vào một ngày
- **Then** đọc "Thứ 6, 19 tháng 12, 4 giờ trống"

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Từ bấm giờ tới hiện màn xác nhận | ≤ 1 s | Playwright, đo thời gian giữa hai mốc, 4G mô phỏng |
| Truy vấn giờ trống | 1 truy vấn cùng trang | Đếm truy vấn Supabase trong log máy chủ cho một lượt tải trang |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-DATLICH-01.1 | — | Chưa có test |
| AC-DATLICH-01.2 | — | Chưa có test |
| AC-DATLICH-01.3 | `tests/pending-hold.test.ts` (nhớ giờ qua đăng nhập) + bấm thử tay | Có test một phần |
| AC-DATLICH-01.4 | — | Chưa có test |
| AC-DATLICH-01.5 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-DATLICH-01.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
