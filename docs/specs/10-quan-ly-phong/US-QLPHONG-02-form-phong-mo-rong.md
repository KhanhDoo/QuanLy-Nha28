# US-QLPHONG-02 · Form phòng: tầng, loại bếp, ngày trống

> **Ghi chú rà soát 21/12/2026:** Phạm vi gọn: chỉ thêm tầng, loại bếp, trống từ ngày. Bỏ bảng `promotions` (ưu đãi là hằng số, US-CHU-02), tiêu đề ngắn, sức chứa, điểm nổi bật, tiện ích theo trạng thái và nút `Xem trước`; bỏ AC-QLPHONG-02.1, 02.3, 02.4.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Quản lý: Phòng](README.md) (`/quan-ly/phong`) | Quản lý | Cao | 6A | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Mọi cải tiến trang khách phụ thuộc dữ liệu có cấu trúc; nếu phải sửa code để đổi ưu đãi hay tiện ích thì chủ nhà không tự làm được.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Phòng có đủ tầng, loại bếp trên trang khách | 4/4 phòng |

## User story

Là chủ nhà, tôi muốn nhập tầng, loại bếp và ngày trống trong form phòng, để trang khách tự hiển thị đúng mà không cần sửa code.

## Mô tả vấn đề (sản phẩm)

Form hiện chỉ có giá, chi phí, tiện ích chữ tự do, mô tả, ảnh. Tầng, loại bếp, ngày trống chưa có chỗ nhập nên trang phòng (US-PHONG-01) không hiện được.

## Hành vi

- Thêm 3 trường, đặt dưới Tên phòng: Tầng (số), Loại bếp (Tách bếp / Bếp trong phòng), Trống từ (ngày, dd/mm/yyyy).
- Trang phòng hiện `Phòng 201 · Tầng 2 · Tách bếp · 25 m² · Tối đa 2 người lớn + 1 trẻ em` và `Trống từ 05/01/2027`.
- Để trống trường nào thì trang khách bỏ mục đó.
- Ô giá vẫn chỉ chủ nhà sửa được (giữ như hiện tại).

## Tiêu chí chấp nhận

### AC-QLPHONG-02.2

- **Given** quản lý không phải chủ nhà
- **When** mở form phòng
- **Then** ô giá bị khoá

### AC-QLPHONG-02.5

- **Given** chủ nhà nhập tầng 2, Tách bếp, trống từ 05/01/2027 cho phòng 201
- **When** lưu
- **Then** trang phòng 201 ghi "Tầng 2 · Tách bếp" và "Trống từ 05/01/2027"

### AC-QLPHONG-02.6

- **Given** chủ nhà để trống ô Tầng
- **When** lưu
- **Then** lưu được; trang phòng bỏ mục tầng, không hiện "—"

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Thời gian lưu form | ≤ 800 ms p75 | Log máy chủ |

## Dữ liệu

- `rooms`: thêm `floor`, `kitchen_type ('tach_rieng','trong_phong')`, `available_from`.

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-QLPHONG-02.2 | — | Chưa có test |
| AC-QLPHONG-02.5 | — | Chưa có test |
| AC-QLPHONG-02.6 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-QLPHONG-02.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
