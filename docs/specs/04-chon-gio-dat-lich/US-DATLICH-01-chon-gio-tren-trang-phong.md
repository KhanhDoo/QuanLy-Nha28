# US-DATLICH-01 · Xem và chọn giờ trước, đăng nhập khi giữ giờ

> **Ghi chú rà soát 21/12/2026:** Đã chốt 21/12/2026 (câu hỏi 3): làm lại như bản 1.0, khách xem và chọn giờ không cần đăng nhập; chỉ đăng nhập (để lấy số điện thoại liên lạc) khi bấm giữ giờ. Làm sớm nhất. Sáu nút giờ ngay trên trang phòng để sau; bỏ AC-DATLICH-01.1 cũ (6 nút giờ trên trang phòng).
>
> **Cập nhật sau PR 37:** AC-DATLICH-01.3 đã làm: bấm giờ khi chưa đăng nhập thì nhớ giờ trong cookie (chỉ form POST đặt được), đăng nhập xong về `/p/[slug]/chon-gio/giu` để tự giữ đúng giờ đó.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Chọn giờ và đặt lịch xem](README.md) (`/p/[slug]/chon-gio, /dang-nhap, /dat-lich/[id]`) | Khách | Cao | 6A | Đang làm |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Mỗi bước thêm trước khi chọn giờ làm rơi khách; khách không biết có giờ trống hay không nên ngại bấm.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Lượt giữ giờ (`slot_held`) mỗi tuần | đếm theo tuần (số tuyệt đối) |
| Lịch xem đã chốt mỗi tuần | ≥ 10 |

## User story

Là khách, tôi muốn xem giờ trống và chọn giờ trước khi phải đăng nhập, để biết có giờ hợp với mình rồi mới bỏ công đăng nhập.

## Mô tả vấn đề (sản phẩm)

Hiện mở trang chọn giờ là bị bắt đăng nhập ngay (`app/p/[slug]/chon-gio/page.tsx`). Khách chưa biết có giờ nào hợp đã phải đăng nhập; đây là chỗ khách dễ rơi nhất trước 15/1/2027.

## Hành vi

- Trang chọn giờ (`/p/[slug]/chon-gio`) mở được khi chưa đăng nhập: thấy dải 7 ngày (thứ + ngày + số giờ trống) và lưới giờ (US-DATLICH-02).
- Bấm giờ rồi bấm giữ: đã đăng nhập thì tạo giữ chỗ 15 phút và sang màn xác nhận; chưa đăng nhập thì sang đăng nhập (US-DATLICH-03), xong tự giữ đúng giờ đó và sang màn xác nhận.
- Màn đăng nhập nói rõ lý do: để lấy số điện thoại liên lạc và giữ giờ cho khách.
- Giờ đang có người giữ hiện mờ (BR-08).
- Để sau: khối dải ngày + 6 nút giờ ngay trên trang phòng.

## Tiêu chí chấp nhận

### AC-DATLICH-01.2

- **Given** khách đã đăng nhập
- **When** chọn giờ 17:00 và bấm giữ
- **Then** tạo giữ chỗ 15 phút và chuyển tới màn xác nhận

### AC-DATLICH-01.3

- **Given** khách chưa đăng nhập chọn giờ 17:00 và bấm giữ
- **When** đăng nhập xong
- **Then** tự giữ giờ 17:00 và tới màn xác nhận

### AC-DATLICH-01.4

- **Given** giờ 17:00 bị người khác chốt trong lúc khách đăng nhập
- **When** khách quay lại
- **Then** thấy "Giờ này vừa có người chọn" và 3 giờ gần nhất

### AC-DATLICH-01.5

- **Given** trình đọc màn hình bật, khách ở trang chọn giờ
- **When** focus vào một ngày
- **Then** đọc "Thứ 6, 19 tháng 12, 4 giờ trống"

### AC-DATLICH-01.6

- **Given** khách chưa đăng nhập
- **When** mở `/p/phong-201/chon-gio`
- **Then** thấy dải ngày và các giờ trống, không bị chuyển sang `/dang-nhap`

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Từ bấm giữ giờ tới hiện màn xác nhận (đã đăng nhập) | ≤ 1 s | Playwright, đo thời gian giữa hai mốc, 4G mô phỏng |
| Truy vấn giờ trống | 1 truy vấn cùng trang | Đếm truy vấn Supabase trong log máy chủ cho một lượt tải trang |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-DATLICH-01.2 | — | Chưa có test |
| AC-DATLICH-01.3 | `tests/pending-hold.test.ts` (nhớ giờ qua đăng nhập) + bấm thử tay | Có test một phần |
| AC-DATLICH-01.4 | — | Chưa có test |
| AC-DATLICH-01.5 | — | Chưa có test |
| AC-DATLICH-01.6 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-DATLICH-01.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
