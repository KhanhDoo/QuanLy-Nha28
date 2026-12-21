# US-DATLICH-03 · Đăng nhập giữ ngữ cảnh, chạy được trong app mạng xã hội

> **Ghi chú rà soát 21/12/2026:** Viết lại theo Telegram vì đăng nhập SMS đang tắt (chỉ hiện khi đặt `SMS_LOGIN_ENABLED=1`). Giữ nhận biết trình duyệt trong Zalo/Facebook và nút sao chép link. Ưu tiên cao, làm cùng US-DATLICH-01.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Chọn giờ và đặt lịch xem](README.md) (`/p/[slug]/chon-gio, /dang-nhap, /dat-lich/[id]`) | Khách | Cao | 6A | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Phần lớn khách đến từ app mạng xã hội, nơi đăng nhập Google hay bị chặn. Đây là bước rơi khách lớn nhất của phễu.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ bắt đầu đăng nhập → đăng nhập xong | ≥ 80% |
| Tỉ lệ giữ chỗ → xác nhận | ≥ 70% |

## User story

Là khách mở link trong Threads, Facebook hay Zalo, tôi muốn đăng nhập nhanh và quay lại đúng giờ mình đã chọn, để không phải chọn lại.

## Mô tả vấn đề (sản phẩm)

Phần lớn khách đến từ app mạng xã hội; trình duyệt trong app thường chặn đăng nhập Google. Đăng nhập SMS đang tắt, nên Telegram là cách chính. Khách kẹt ở bước này thì bỏ.

## Hành vi

- Màn đăng nhập nói rõ lý do: "Để giữ giờ cho bạn và nhắc lịch. Chúng tôi không đăng gì lên tài khoản của bạn."
- Thứ tự mặc định: Telegram, Google. Số điện thoại (SMS) chỉ hiện khi bật `SMS_LOGIN_ENABLED=1`, đứng sau Telegram.
- Phát hiện trình duyệt trong app (Zalo, Facebook, Messenger, Threads, Instagram): Telegram đứng đầu, Google xuống cuối kèm dòng "Nếu Google báo lỗi, mở trang bằng trình duyệt" + nút `Sao chép link`.
- Sau đăng nhập quay về đúng bước và giờ đã chọn (`safe-redirect` đã có).

## Tiêu chí chấp nhận

### AC-DATLICH-03.1

- **Given** khách mở link trong trình duyệt của Facebook trên iOS, SMS đang tắt
- **When** tới màn đăng nhập
- **Then** Telegram đứng đầu, Google cuối kèm hướng dẫn mở bằng trình duyệt và nút `Sao chép link`; không có nút SMS

### AC-DATLICH-03.2

- **Given** khách trong trình duyệt của Zalo trên Android đã chọn giờ 17:00
- **When** đăng nhập bằng Telegram (chia sẻ số điện thoại cho bot)
- **Then** hoàn tất, quay về đúng bước và giữ đúng giờ 17:00

### AC-DATLICH-03.3

- **Given** đăng nhập SMS đang bật và khách ở ô nhập mã OTP
- **When** bàn phím mở
- **Then** là bàn phím số và gợi ý mã từ tin nhắn (chỉ kiểm khi bật SMS)

### AC-DATLICH-03.4

- **Given** khách mở màn đăng nhập và đăng nhập bằng Telegram
- **When** đăng nhập xong
- **Then** ghi hai sự kiện `login_viewed` và `login_done` với phương thức `telegram` (cùng tên sự kiện US-CHUNG-03)

### AC-DATLICH-03.5

- **Given** khách trong trình duyệt của app
- **When** bấm `Sao chép link`
- **Then** link trang đăng nhập kèm giờ đã chọn vào clipboard và có thông báo "Đã sao chép"

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| SDK bên thứ ba tải trước khi bấm | 0 | DevTools Network |
| Thời gian đăng nhập Telegram (không tính chờ mở app) | ≤ 30 s | Kiểm thử tay trên điện thoại thật |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-DATLICH-03.1 | — | Chưa có test |
| AC-DATLICH-03.2 | — | Chưa có test |
| AC-DATLICH-03.3 | — | Chưa có test |
| AC-DATLICH-03.4 | — | Chưa có test |
| AC-DATLICH-03.5 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-DATLICH-03.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
