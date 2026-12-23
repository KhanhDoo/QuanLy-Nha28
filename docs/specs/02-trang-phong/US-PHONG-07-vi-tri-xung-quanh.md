# US-PHONG-07 · Vị trí, địa điểm xung quanh và thời gian đi làm

> **Ghi chú rà soát 21/12/2026:** Chờ chủ nhà trả lời: anh/chị có cho số phút đi tới các điểm (Kingfood, Vincom+ Quận 2, BV Lê Văn Thịnh, Thủ Thiêm, Quận 1, Cát Lái) không? (câu hỏi mở 1). Đề xuất: làm trước nút `Sao chép địa chỉ`, lấy địa chỉ từ dữ liệu tòa nhà; khối đi làm thêm khi có số.
>
> **Đã chốt 22/12/2026:** thời gian đi tới các điểm chủ nhà đã nhập trên web (Quản trị › Tòa nhà, mục Xung quanh, dạng "Tên - X phút"). Story dùng dữ liệu đó, không cần thêm cột; trang phòng hiện cả số phút (hiện mới hiện tên). Nút `Sao chép địa chỉ` làm cùng.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang phòng](README.md) (`/p/[slug]`) | Khách | Trung bình | 6D | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Người đi làm quyết định theo đường đi; không có thời gian di chuyển thì họ tự tra hoặc bỏ qua vì nghĩ Bình Trưng xa.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Câu hỏi "đi … mất bao lâu" qua tin nhắn | đếm tay theo tuần |

## User story

Là người đi làm ở Thủ Thiêm/Quận 1/Cát Lái hoặc BV Lê Văn Thịnh, tôi muốn biết đi mất bao lâu và gần đó có siêu thị, TTTM gì, để đánh giá vị trí.

## Mô tả vấn đề (sản phẩm)

Trang phòng chỉ có bản đồ. Địa điểm xung quanh mới có ở trang chủ và chưa có thời gian di chuyển.

## Hành vi

- Bản đồ nhúng (giữ như hiện tại) + địa chỉ `28 Đường 39, Bình Trưng (Quận 2 cũ), TP. Thủ Đức` + nút `Sao chép địa chỉ` và `Chỉ đường`.
- Danh sách xung quanh: icon theo loại + tên + thời gian (`5 phút đi bộ`, `7 phút xe máy`), sắp theo khoảng cách. Gồm Kingfood, Vincom+ Quận 2 (307 Nguyễn Duy Trinh), BV Lê Văn Thịnh, đường Nguyễn Duy Trinh.
- Khối "Đi làm (xe máy, giờ cao điểm, ước tính)": Thủ Thiêm, Quận 1, Cát Lái.
- Đoạn "Khu phố" 2–3 câu do chủ nhà viết.

## Tiêu chí chấp nhận

### AC-PHONG-07.1

- **Given** chủ nhà chưa nhập số phút tới Kingfood
- **When** khách xem mục xung quanh
- **Then** Kingfood hiện tên, không có số phút

### AC-PHONG-07.2

- **Given** khách bấm `Chỉ đường`
- **When** nút được bấm
- **Then** Google Maps mở ở tab mới với `rel=noopener`

### AC-PHONG-07.3

- **Given** khách bấm `Sao chép địa chỉ`
- **When** nút được bấm
- **Then** địa chỉ vào clipboard và có toast "Đã sao chép"

### AC-PHONG-07.4

- **Given** bản đồ hiển thị
- **When** khách xem
- **Then** không có số phòng hay tầng trên bản đồ

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Dung lượng tải trước khi bấm bản đồ (điện thoại) | ≤ 80 KB (ảnh tĩnh) | DevTools Network |
| Iframe bản đồ | chỉ tải khi bấm hoặc gần màn hình | DevTools Network |

## Dữ liệu

- `building.nearby` thêm `type`, `minutes`, `mode`; thêm `building.commute`, `building.neighborhood`.

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-PHONG-07.1 | — | Chưa có test |
| AC-PHONG-07.2 | — | Chưa có test |
| AC-PHONG-07.3 | — | Chưa có test |
| AC-PHONG-07.4 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-PHONG-07.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
