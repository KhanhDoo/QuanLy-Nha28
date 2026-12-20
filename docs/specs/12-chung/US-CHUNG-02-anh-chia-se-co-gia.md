# US-CHUNG-02 · Ảnh xem trước khi chia sẻ có giá và trạng thái

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Yêu cầu chung toàn site](README.md) (`mọi trang`) | Khách + Quản lý | Thấp | 6F | Nháp |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Link gửi qua Zalo/Messenger không có giá nên người nhận ít bấm.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ bấm link chia sẻ | tăng 20% so với nền |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách gửi link qua Zalo/Messenger, tôi muốn ảnh xem trước có giá và "còn trống", để người nhận hiểu ngay.

## Mô tả vấn đề (sản phẩm)

Ảnh Open Graph 1200×630 đã có nhưng chỉ là ảnh bìa.

## Hành vi

- Thêm dải dưới ảnh: tên phòng, giá (ưu đãi), "Còn trống" / "Đã thuê".
- Đổi giá/trạng thái thì `?v=` đổi để xoá cache.

## Tiêu chí chấp nhận

### AC-CHUNG-02.1

- **Given** chủ nhà đổi giá phòng 201
- **When** dán link vào Facebook Sharing Debugger
- **Then** ảnh xem trước có giá mới

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Thời gian tạo ảnh lần đầu | ≤ 1 s | Log máy chủ |
| Ảnh được cache CDN | có | Header `x-vercel-cache` |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-CHUNG-02.1 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-CHUNG-02.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
