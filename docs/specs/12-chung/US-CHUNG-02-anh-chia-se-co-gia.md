# US-CHUNG-02 · Ảnh xem trước khi chia sẻ có giá và trạng thái

> **Ghi chú rà soát 21/12/2026:** Tiêu đề chia sẻ đã có giá. Story chỉ còn: đưa giá và trạng thái phòng vào khoá cache ảnh xem trước; chỉ số đổi sang lượt vào từ Zalo/Messenger.

> **Cập nhật 22/12/2026:** mọi trang khách đã có thẻ xem trước (AC-CHUNG-02.3). Ảnh là JPEG dưới 100 KB. Trang chủ dùng ảnh sân thượng; 101, 201, 301 mỗi phòng một góc khác nhau, chọn cố định trong `lib/share.ts`. Giá và trạng thái chưa in lên ảnh (AC-CHUNG-02.1, 02.2).

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Yêu cầu chung toàn site](README.md) (`mọi trang`) | Khách + Quản lý | Thấp | 6F | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Link gửi qua Zalo/Messenger không có giá nên người nhận ít bấm.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Lượt vào trang từ Zalo/Messenger mỗi tuần | đếm theo tuần (nguồn khách, referrer) |

## User story

Là khách gửi link qua Zalo/Messenger, tôi muốn ảnh xem trước có giá và "còn trống", để người nhận hiểu ngay.

## Mô tả vấn đề (sản phẩm)

Ảnh Open Graph 1200×630 đã có nhưng chỉ là ảnh bìa.

## Hành vi

- Thêm dải dưới ảnh: tên phòng, giá (ưu đãi), "Còn trống" / "Đã thuê".
- Khoá cache ảnh (`?v=`) tính từ giá, giá ưu đãi và trạng thái phòng; đổi một trong số đó thì link ảnh đổi, Zalo/Facebook lấy ảnh mới.

## Tiêu chí chấp nhận

### AC-CHUNG-02.1

- **Given** chủ nhà đổi giá phòng 201
- **When** dán link vào Facebook Sharing Debugger
- **Then** ảnh xem trước có giá mới

### AC-CHUNG-02.2

- **Given** phòng 201 chuyển từ `trong` sang `da_thue`
- **When** xem thẻ `og:image` của trang phòng
- **Then** giá trị `v=` trong link ảnh khác trước

### AC-CHUNG-02.3

- **Given** một đường dẫn bất kỳ khách mở được (trang chủ, phòng, chọn giờ, nhắn tin, đăng nhập, lịch hẹn)
- **When** gửi qua Zalo, Messenger, Facebook hoặc Telegram
- **Then** thẻ xem trước có tiêu đề, mô tả và ảnh 1200×630; trang lịch hẹn không để lộ tên khách, phòng hay giờ hẹn

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Thời gian tạo ảnh lần đầu | ≤ 1 s | Log máy chủ |
| Ảnh được cache CDN | có | Header `x-vercel-cache` |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-CHUNG-02.1 | — | Chưa có test |
| AC-CHUNG-02.2 | — | Chưa có test |
| AC-CHUNG-02.3 | `tests/share.test.ts` | Có test, xanh |

Đặt mã AC vào tên test, ví dụ `test('AC-CHUNG-02.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
