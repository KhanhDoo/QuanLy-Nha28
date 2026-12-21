# US-KHACH-03 · Chia sẻ phòng cho người ở cùng

> **Ghi chú rà soát 21/12/2026:** Phạm vi gọn: chỉ thêm `utm_source=share` vào link chia sẻ (sửa 1 dòng) để báo cáo Nguồn khách ghi "Khách chia sẻ". Hoãn sheet chia sẻ trên máy tính; bỏ AC-KHACH-03.1.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Tài khoản khách: lịch hẹn, yêu thích, chia sẻ](README.md) (`/lich-hen, /yeu-thich, /tai-khoan`) | Khách | Thấp | 6F | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Quyết định thuê thường do 2 người (vợ chồng, cặp đôi); người còn lại không xem được dễ phản đối hoặc kéo dài.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Lịch xem có nguồn "Khách chia sẻ" mỗi tuần | đếm theo tuần (báo cáo Nguồn khách) |

## User story

Là khách, tôi muốn gửi phòng cho vợ/chồng hoặc bạn ở cùng qua Zalo, Messenger, để cùng quyết định.

## Mô tả vấn đề (sản phẩm)

Nút chia sẻ đã dùng Web Share, nhưng link gửi đi không có nguồn, nên người nhận đặt lịch thì báo cáo Nguồn khách ghi "Trực tiếp".

## Hành vi

- Điện thoại: Web Share API (đã có).
- Link chia sẻ thêm `utm_source=share`, ví dụ `quanly-nha28.vercel.app/p/phong-201?utm_source=share`. Khách không thấy gì khác.
- Báo cáo Nguồn khách ghi nguồn này là "Khách chia sẻ".
- Hoãn: sheet Sao chép link, Zalo, Messenger, Telegram trên máy tính.

## Tiêu chí chấp nhận

### AC-KHACH-03.2

- **Given** link được sao chép
- **When** kiểm tra URL
- **Then** có `utm_source=share`

### AC-KHACH-03.3

- **Given** người nhận mở link có `utm_source=share` và đặt lịch
- **When** chủ nhà mở báo cáo Nguồn khách
- **Then** lịch đó nằm ở nguồn "Khách chia sẻ"

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| SDK Facebook/Zalo tải | 0 | DevTools Network |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-KHACH-03.2 | — | Chưa có test |
| AC-KHACH-03.3 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-KHACH-03.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
