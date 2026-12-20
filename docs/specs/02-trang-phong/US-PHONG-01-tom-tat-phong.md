# US-PHONG-01 · Tóm tắt phòng có cấu trúc

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang phòng](README.md) (`/p/[slug]`) | Khách | Cao | 6A | Nháp |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách không đọc kỹ mô tả, đặt lịch xong mới biết phòng không đủ chỗ hoặc không có bếp riêng, gây vắng mặt hoặc xem uổng.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Kết quả "Không thích vì không hợp nhu cầu" | giảm 50% so với nền |
| Tỉ lệ vắng mặt | ≤ 15% |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách, tôi muốn đọc ngay dưới tên phòng: diện tích, sức chứa, loại bếp, tầng và tình trạng trống, để biết phòng có hợp với mình không trước khi xem kỹ.

## Mô tả vấn đề (sản phẩm)

Hiện chỉ hiện diện tích và địa chỉ. Sức chứa (2 người lớn + 1 trẻ em), loại bếp, tầng nằm lẫn trong mô tả chữ, khách đọc lướt sẽ bỏ qua và hỏi lại.

## Hành vi

- Tiêu đề `h1`: tên + dòng ngắn, ví dụ `Phòng 201 · Tách bếp, ban công nắng sớm` (trường `headline`, ≤ 50 ký tự).
- Dòng tóm tắt: `25 m² · Tối đa 2 người lớn + 1 trẻ em · Tách bếp · Tầng 2`.
- Pill trạng thái: `Còn trống, vào ở ngay` / `Trống từ 01/01/2027` / `Đang giữ tới 20/12` / `Đang sửa`.
- Dòng đánh giá rút gọn (`★ 4,9 · 12 đánh giá` hoặc `Phòng mới · Chưa có đánh giá`), bấm cuộn tới mục đánh giá.

## Tiêu chí chấp nhận

### AC-PHONG-01.1

- **Given** phòng 201 có đủ diện tích, sức chứa, loại bếp, tầng
- **When** khách mở trang phòng
- **Then** dòng tóm tắt là "25 m² · Tối đa 2 người lớn + 1 trẻ em · Tách bếp · Tầng 2"

### AC-PHONG-01.2

- **Given** phòng chưa nhập tầng
- **When** khách mở trang phòng
- **Then** dòng tóm tắt bỏ mục tầng, không hiện "—"

### AC-PHONG-01.3

- **Given** phòng đang giữ tới 20/12
- **When** khách mở trang phòng
- **Then** pill ghi chữ "Đang giữ tới 20/12" kèm icon, không chỉ có màu

### AC-PHONG-01.4

- **Given** màn 390×844
- **When** khách cuộn xuống một lần dưới ảnh
- **Then** thấy tên, dòng tóm tắt và thanh dưới có giá

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Truy vấn thêm | 0 | Đếm truy vấn Supabase trong log máy chủ cho một lượt tải trang |
| LCP trang phòng | ≤ 2,5 s | Vercel Speed Insights, p75 điện thoại, 28 ngày |

## Dữ liệu

- `rooms`: thêm `floor`, `kitchen_type`, `max_adults`, `max_children`, `available_from`, `headline`.

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-PHONG-01.1 | — | Chưa có test |
| AC-PHONG-01.2 | — | Chưa có test |
| AC-PHONG-01.3 | — | Chưa có test |
| AC-PHONG-01.4 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-PHONG-01.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
