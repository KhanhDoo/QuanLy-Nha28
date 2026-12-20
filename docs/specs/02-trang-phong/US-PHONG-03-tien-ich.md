# US-PHONG-03 · Tiện ích có icon, trạng thái và "Hiện tất cả"

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang phòng](README.md) (`/p/[slug]`) | Khách | Cao | 6A | Nháp |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Tiện ích là lợi thế lớn (bếp, ban công, máy giặt) nhưng đang hiện dạng chữ, khách lướt qua không nhận ra giá trị so với phòng trọ cùng giá.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ trang phòng → chọn giờ | tăng 10% so với nền |
| Câu hỏi "có … không" về tiện ích qua tin nhắn | giảm 50% |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách, tôi muốn lướt nhanh danh sách tiện ích có icon và biết rõ thứ nào có, thứ nào đang làm, thứ nào không có, để so với nhu cầu của mình.

## Mô tả vấn đề (sản phẩm)

Tiện ích trong phòng hiện là chữ tự do có dấu chấm đầu dòng, không icon, không có trạng thái "đang hoàn thiện" hay "không có".

## Hành vi

- Tiện ích lưu dạng mã cố định (danh mục trong `design-system/icon.md`), mỗi mã có icon, nhãn, nhóm (Phòng, Bếp, Giặt, An toàn, Tòa nhà, Kết nối).
- Mỗi tiện ích có trạng thái `co` / `dang_hoan_thien` (kèm ngày dự kiến) / `khong_co`.
- Trang phòng hiện 10 tiện ích đầu theo thứ tự ưu tiên (ban công, bếp, máy lạnh, máy giặt, tủ lạnh, camera, PCCC, chỗ để xe, sân thượng, wifi), lưới 2 cột máy tính / 1 cột điện thoại.
- Nút `Hiện tất cả N tiện ích` mở sheet chia nhóm; cuối sheet nhóm "Không có" với icon gạch chéo (ví dụ "Không nuôi thú cưng").
- Tiện ích tòa nhà (camera, PCCC, khu giặt, sân thượng, để xe) gộp vào trang phòng, không bắt quản lý nhập lại cho từng phòng.

## Tiêu chí chấp nhận

### AC-PHONG-03.1

- **Given** thang máy và vân tay có trạng thái `dang_hoan_thien`
- **When** khách mở trang phòng
- **Then** hai mục ghi "Đang hoàn thiện · dự kiến giữa tháng 2/2027"

### AC-PHONG-03.2

- **Given** phòng có 18 tiện ích
- **When** khách bấm `Hiện tất cả 18 tiện ích`
- **Then** sheet hiện đủ 18 mục chia nhóm và nhóm "Không có" ở cuối

### AC-PHONG-03.3

- **Given** mỗi tiện ích hiển thị
- **When** trình đọc màn hình đọc
- **Then** đọc nhãn chữ, icon bị bỏ qua (`aria-hidden`)

### AC-PHONG-03.4

- **Given** phòng có tiện ích chữ tự do cũ không khớp mã
- **When** chạy migration chuyển dữ liệu
- **Then** tiện ích đó hiện ở nhóm "Khác" trong trang quản lý

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Dung lượng sprite icon | ≤ 15 KB nén | Báo cáo dung lượng `next build` (First Load JS) |

## Dữ liệu

- Bảng mới `room_amenities (room_id, code, state, expected_date, note)`.

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-PHONG-03.1 | — | Chưa có test |
| AC-PHONG-03.2 | — | Chưa có test |
| AC-PHONG-03.3 | — | Chưa có test |
| AC-PHONG-03.4 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-PHONG-03.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
