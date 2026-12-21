# US-KHACH-01 · Lịch hẹn của tôi: Sắp tới / Đã qua

> **Ghi chú rà soát 21/12/2026:** Code đã có hai tab Sắp tới / Đã qua và các nút trên thẻ. Sửa AC-KHACH-01.2 cho khớp code và US-CHUNHA-03: trong 2 giờ trước giờ xem chỉ khoá Đổi, vẫn cho Huỷ (ghi huỷ muộn). Nút `Viết đánh giá` hoãn cùng gói đánh giá. Việc còn lại: viết test theo mã AC.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Tài khoản khách: lịch hẹn, yêu thích, chia sẻ](README.md) (`/lich-hen, /yeu-thich, /tai-khoan`) | Khách | Trung bình | 6D | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách muốn đổi giờ nhưng không tìm thấy cách, nên bỏ không đến thay vì đổi.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ vắng mặt | ≤ 15% |
| Tỉ lệ đổi lịch tự làm trên web / tổng đổi lịch | ≥ 70% |

## User story

Là khách, tôi muốn thấy các lịch sắp tới và đã qua với nút đổi, huỷ, chỉ đường, viết đánh giá, để tự xử lý mà không phải nhắn.

## Mô tả vấn đề (sản phẩm)

Danh sách lịch hiện không tách sắp tới/đã qua và chưa có lối vào đánh giá.

## Hành vi

- Hai tab Sắp tới / Đã qua (đã có).
- Thẻ: ảnh phòng, ngày giờ, trạng thái (Đang giữ / Đã đặt / Chờ chủ nhà xác nhận / Đã huỷ / Đã xem), nút Đổi · Huỷ · Chỉ đường · Nhắn tin.
- Còn dưới 2 giờ tới giờ xem: nút Đổi thay bằng Gọi/Nhắn quản lý; nút Huỷ vẫn còn, huỷ lúc này ghi là huỷ muộn.
- Nút `Viết đánh giá` cho lịch đã xem: hoãn cùng US-DANHGIA-01.

## Tiêu chí chấp nhận

### AC-KHACH-01.1

- **Given** khách có 1 lịch sắp tới và 2 lịch đã xem
- **When** mở `/lich-hen`
- **Then** tab Sắp tới có 1 thẻ, tab Đã qua có 2 thẻ

### AC-KHACH-01.2

- **Given** lịch còn 90 phút
- **When** khách xem thẻ
- **Then** nút Đổi thay bằng Gọi/Nhắn quản lý; nút Huỷ vẫn còn và huỷ được ghi là huỷ muộn

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Số truy vấn | 1 | Đếm truy vấn Supabase trong log máy chủ cho một lượt tải trang |
| LCP | ≤ 2,0 s | Vercel Speed Insights, p75 điện thoại, 28 ngày |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-KHACH-01.1 | — | Chưa có test |
| AC-KHACH-01.2 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-KHACH-01.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
