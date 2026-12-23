# US-KHACH-02 · Lưu phòng yêu thích không cần đăng nhập

> **Ghi chú rà soát 21/12/2026:** **Bỏ, giữ bắt đăng nhập khi lưu.** Mỗi lần lưu đang báo cho quản lý một khách quan tâm; lưu ẩn danh sẽ mất tín hiệu này. Danh sách "Phòng đã lưu" đã có.
>
> **Cập nhật 23/12/2026:** chủ nhà bỏ hẳn tính năng: gỡ nút ♥ ở trang phòng, mục "Phòng đã lưu" ở Lịch hẹn và số ♥ trong trang quản lý. Dữ liệu cũ trong `customer_favorites` vẫn giữ.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Tài khoản khách: lịch hẹn, yêu thích, chia sẻ](README.md) (`/lich-hen, /yeu-thich, /tai-khoan`) | Khách | Thấp | 6F | Bỏ |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách thuê nhà thường so nhiều nơi trong vài ngày; không lưu được thì họ quên Nhà 28.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ khách đã lưu quay lại trong 7 ngày | ≥ 30% |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách đang tìm nhiều nơi, tôi muốn bấm tim lưu phòng mà chưa cần đăng nhập và xem lại danh sách sau, để so sánh.

## Mô tả vấn đề (sản phẩm)

Tim hiện cần đăng nhập và chưa có trang danh sách.

## Hành vi

- Chưa đăng nhập: lưu tạm trên máy (localStorage); đăng nhập xong gộp vào tài khoản.
- Toast "Đã lưu · Xem danh sách".
- Trang `/yeu-thich`: lưới thẻ phòng đã lưu kèm trạng thái mới nhất ("Vừa được thuê").

## Tiêu chí chấp nhận

### AC-KHACH-02.1

- **Given** khách chưa đăng nhập lưu phòng 201 và 203
- **When** đăng nhập
- **Then** hai phòng có trong `/yeu-thich`, không trùng

### AC-KHACH-02.2

- **Given** khách bấm tim
- **When** phòng được lưu
- **Then** toast `role=status` "Đã lưu · Xem danh sách"

### AC-KHACH-02.3

- **Given** phòng đã lưu chuyển sang `da_thue`
- **When** khách mở `/yeu-thich`
- **Then** thẻ ghi "Vừa được thuê"

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Thời gian tim đổi trạng thái | ≤ 100 ms (optimistic) | Playwright, đo thời gian giữa hai mốc, 4G mô phỏng |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-KHACH-02.1 | — | Chưa có test |
| AC-KHACH-02.2 | — | Chưa có test |
| AC-KHACH-02.3 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-KHACH-02.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
