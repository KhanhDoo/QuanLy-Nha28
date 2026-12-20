# US-DATLICH-03 · Đăng nhập giữ ngữ cảnh, chạy được trong app mạng xã hội

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Chọn giờ và đặt lịch xem](README.md) (`/p/[slug]/chon-gio, /dang-nhap, /dat-lich/[id]`) | Khách | Cao | 6A | Nháp |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Phần lớn khách đến từ app mạng xã hội, nơi đăng nhập Google hay bị chặn. Đây là bước rơi khách lớn nhất của phễu.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ bắt đầu đăng nhập → đăng nhập xong | ≥ 80% |
| Tỉ lệ giữ chỗ → xác nhận | ≥ 70% |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách mở link trong Threads, Facebook hay Zalo, tôi muốn đăng nhập nhanh và quay lại đúng giờ mình đã chọn, để không phải chọn lại.

## Mô tả vấn đề (sản phẩm)

Phần lớn khách đến từ app mạng xã hội; trình duyệt trong app thường chặn đăng nhập Google. Khách kẹt ở bước này và bỏ.

## Hành vi

- Màn đăng nhập nói rõ lý do: "Để giữ giờ cho bạn và nhắc lịch. Chúng tôi không đăng gì lên tài khoản của bạn."
- Phát hiện trình duyệt trong app: đưa Telegram và SMS lên trước, Google xuống cuối kèm dòng "Nếu Google báo lỗi, mở trang bằng trình duyệt" + nút sao chép link.
- Thứ tự mặc định: Telegram, Google, Số điện thoại.
- Sau đăng nhập quay về đúng bước và giờ đã chọn (`safe-redirect` đã có).

## Tiêu chí chấp nhận

### AC-DATLICH-03.1

- **Given** khách mở link trong trình duyệt của Facebook trên iOS
- **When** tới màn đăng nhập
- **Then** Telegram và SMS đứng trước, Google cuối kèm hướng dẫn mở bằng trình duyệt

### AC-DATLICH-03.2

- **Given** khách trong trình duyệt của Zalo trên Android
- **When** đăng nhập bằng SMS
- **Then** hoàn tất và quay về đúng bước

### AC-DATLICH-03.3

- **Given** ô nhập mã OTP
- **When** bàn phím mở
- **Then** là bàn phím số và gợi ý mã từ tin nhắn

### AC-DATLICH-03.4

- **Given** khách bắt đầu đăng nhập bằng Telegram
- **When** đăng nhập xong
- **Then** ghi hai sự kiện `login_started` và `login_done` với phương thức `telegram`

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| SDK bên thứ ba tải trước khi bấm | 0 | DevTools Network |
| Thời gian đăng nhập SMS (không tính chờ tin) | ≤ 30 s | Kiểm thử tay |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-DATLICH-03.1 | — | Chưa có test |
| AC-DATLICH-03.2 | — | Chưa có test |
| AC-DATLICH-03.3 | — | Chưa có test |
| AC-DATLICH-03.4 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-DATLICH-03.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
