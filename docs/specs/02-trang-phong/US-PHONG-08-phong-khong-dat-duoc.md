# US-PHONG-08 · Phòng không đặt được và "Báo tôi khi có phòng"

> **Ghi chú rà soát 21/12/2026:** Hiện phòng đã thuê chỉ ra màn "Đường dẫn đã tắt" (`app/p/[slug]/page.tsx`). Cần ngay khi có phòng được cọc mà bài đăng cũ vẫn chạy. Phòng đang giữ theo BR-29 (ẩn giờ trong thời gian giữ), không còn chờ câu hỏi mở. Gộp "Báo tôi khi có giờ mới" từ US-DATLICH-02 vào đây.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang phòng](README.md) (`/p/[slug]`) | Khách | Cao | 6A | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Bài đăng cũ vẫn kéo khách vào link phòng đã thuê; hiện khách gặp ngõ cụt và mất luôn, dù còn phòng khác trống.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ khách vào phòng đã thuê → mở phòng khác hoặc để lại số | ≥ 30% |
| Số khách chờ phòng được báo và đặt lịch khi có phòng | đo, mục tiêu ≥ 20% |

## User story

Là khách mở link một phòng đã thuê hoặc đang giữ, tôi muốn thấy ngay phòng tương tự còn trống hoặc để lại số được báo, để không phải bắt đầu lại từ đầu.

## Mô tả vấn đề (sản phẩm)

Link phòng đã thuê hiện chỉ có dòng "Đường dẫn đã tắt". Bài đăng cũ vẫn chạy, khách bấm vào là mất.

## Hành vi

- Đã thuê / tắt link: tiêu đề "Phòng 201 đã có người thuê" + lưới thẻ các phòng còn trống (ưu tiên cùng loại bếp) + nút `Báo tôi khi có phòng`.
- `Báo tôi khi có phòng`: nhập tên + SĐT (hoặc dùng tài khoản đã đăng nhập), chọn loại phòng; lưu vào Khách quan tâm với lý do `no_room`. *(21/12/2026: trang Khách quan tâm đã bỏ; khi làm story này cần chốt lại nơi quản lý xem danh sách chờ.)*
- Đang giữ: vẫn xem được trang, pill cảnh báo; giờ xem trong thời gian giữ bị ẩn (BR-29); có nút `Báo tôi khi có phòng`.
- Đang sửa: "Phòng đang sửa, dự kiến xong …".
- Không có giờ trống 7 ngày (trang phòng hoặc trang chọn giờ): ghi "Chưa mở giờ xem tuần này" + `Nhắn để hẹn giờ khác` + `Báo tôi khi có giờ mới` (chuyển từ US-DATLICH-02): lưu Khách quan tâm lý do `no_slot`, quản lý thấy khi mở thêm giờ cho phòng đó.

## Tiêu chí chấp nhận

### AC-PHONG-08.1

- **Given** phòng 201 `da_thue` và phòng 101 còn trống cùng loại
- **When** khách mở `/p/phong-201`
- **Then** thấy "Phòng 201 đã có người thuê" và thẻ phòng 101 đứng đầu danh sách

### AC-PHONG-08.2

- **Given** khách ở trang phòng đã thuê
- **When** điền tên, SĐT và bấm `Báo tôi khi có phòng`
- **Then** tạo bản ghi Khách quan tâm lý do `no_room`

### AC-PHONG-08.3

- **Given** phòng 101 chuyển về `trong`
- **When** quản lý mở tab Việc cần làm
- **Then** thấy danh sách khách đã đăng ký báo phù hợp loại phòng

### AC-PHONG-08.4

- **Given** phòng đã thuê
- **When** kiểm tra phản hồi HTTP
- **Then** mã 200 kèm `noindex`

### AC-PHONG-08.5

- **Given** phòng 203 `trong` nhưng không có giờ trống trong 7 ngày
- **When** khách bấm `Báo tôi khi có giờ mới`
- **Then** tạo bản ghi Khách quan tâm lý do `no_slot` cho phòng 203

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Ảnh của phòng đã thuê được tải | 0 | DevTools Network |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-PHONG-08.1 | — | Chưa có test |
| AC-PHONG-08.2 | — | Chưa có test |
| AC-PHONG-08.3 | — | Chưa có test |
| AC-PHONG-08.4 | — | Chưa có test |
| AC-PHONG-08.5 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-PHONG-08.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
