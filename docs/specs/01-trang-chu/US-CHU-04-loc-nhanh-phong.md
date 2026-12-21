# US-CHU-04 · Lọc nhanh phòng

> **Ghi chú rà soát 21/12/2026:** **Bỏ.** Chỉ có 4 phòng, 2 loại bếp, và trang chủ đã chia thành 2 hàng riêng nên không cần bộ lọc.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang chủ tòa nhà](README.md) (`/`) | Khách | Trung bình | 6A | Bỏ |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Hai nhóm khách cần hai loại phòng khác nhau (gia đình cần tách bếp, người đi làm cần giá thấp). Lẫn lộn làm khách tưởng không có phòng hợp với mình.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ phiên có dùng lọc → đặt lịch | cao hơn phiên không lọc |
| Tỉ lệ đặt lịch từ link bài nhóm A (`?bep=tach`) | tăng 15% so với nền |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách chỉ quan tâm phòng tách bếp (hoặc chỉ phòng còn trống), tôi muốn bấm một nút để chỉ thấy những phòng đó, để khỏi lẫn.

## Mô tả vấn đề (sản phẩm)

Có hai loại phòng với giá khác nhau. Khách nhóm A (gia đình) cần tách bếp, nhóm B có thể chọn bếp trong phòng cho rẻ hơn, nhưng danh sách hiện không phân biệt.

## Hành vi

- Hàng chip trên lưới phòng: `Tất cả` · `Tách bếp` · `Bếp trong phòng` · `Còn trống`.
- Chọn một chip lọc ngay, không tải lại trang; chip chọn có viền đậm 2px.
- Chip nào cho kết quả 0 phòng thì mờ và ghi `(0)`.
- Bộ lọc ghi vào URL (`?bep=tach`) để chia sẻ link đã lọc được, và để link trong bài đăng nhóm A trỏ thẳng vào phòng tách bếp.

## Tiêu chí chấp nhận

### AC-CHU-04.1

- **Given** có phòng tách bếp và bếp trong phòng
- **When** khách mở `/?bep=tach`
- **Then** chỉ thấy phòng tách bếp, chip `Tách bếp` đang chọn

### AC-CHU-04.2

- **Given** khách đang ở trang chủ
- **When** bấm chip `Bếp trong phòng`
- **Then** danh sách lọc ngay, URL đổi thành `?bep=trong`, trang không tải lại

### AC-CHU-04.3

- **Given** chip đang focus
- **When** khách bấm phím mũi tên phải
- **Then** chip kế tiếp được chọn

### AC-CHU-04.4

- **Given** không có phòng nào còn trống
- **When** trang chủ hiển thị
- **Then** chip `Còn trống` mờ và ghi `(0)`

### AC-CHU-04.5

- **Given** lọc xong
- **When** trình đọc màn hình đang bật
- **Then** đọc "Hiện 3 phòng"

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| INP khi bấm chip | ≤ 100 ms | Playwright, đo thời gian giữa hai mốc, 4G mô phỏng |
| Lượt gọi máy chủ khi lọc | 0 | DevTools Network |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-CHU-04.1 | — | Chưa có test |
| AC-CHU-04.2 | — | Chưa có test |
| AC-CHU-04.3 | — | Chưa có test |
| AC-CHU-04.4 | — | Chưa có test |
| AC-CHU-04.5 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-CHU-04.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
