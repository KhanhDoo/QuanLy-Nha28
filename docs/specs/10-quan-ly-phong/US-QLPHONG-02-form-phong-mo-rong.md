# US-QLPHONG-02 · Form phòng mở rộng

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Quản lý: Phòng](README.md) (`/quan-ly/phong`) | Quản lý | Cao | 6A | Nháp |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Mọi cải tiến trang khách phụ thuộc dữ liệu có cấu trúc; nếu phải sửa code để đổi ưu đãi hay tiện ích thì chủ nhà không tự làm được.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Thời gian chủ nhà tự đổi ưu đãi hoặc trạng thái tiện ích | ≤ 2 phút, không cần lập trình viên |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là chủ nhà, tôi muốn nhập tầng, loại bếp, sức chứa, ngày trống, tiện ích theo trạng thái và ưu đãi trong form phòng, để trang khách tự hiển thị đúng mà không cần sửa code.

## Mô tả vấn đề (sản phẩm)

Form hiện chỉ có giá, chi phí, tiện ích chữ tự do, mô tả, ảnh.

## Hành vi

- Thêm trường: tiêu đề ngắn (≤ 50), tầng, loại bếp, tối đa người lớn/trẻ em, trống từ ngày, 3 điểm nổi bật (chọn mã).
- Tiện ích: danh sách mã có ô chọn trạng thái Có / Đang hoàn thiện (+ ngày) / Không có.
- Ưu đãi: số tiền giảm/tháng, số tháng, hạn; áp dụng cho phòng này hoặc cả tòa.
- Ảnh: nhãn khu vực + mô tả (US-ANH-01).

## Tiêu chí chấp nhận

### AC-QLPHONG-02.1

- **Given** quản lý nhập tiêu đề 60 ký tự
- **When** rời ô
- **Then** lỗi "Tối đa 50 ký tự" hiện dưới ô

### AC-QLPHONG-02.2

- **Given** quản lý không phải chủ nhà
- **When** mở form phòng
- **Then** ô giá bị khoá

### AC-QLPHONG-02.3

- **Given** chủ nhà tạo ưu đãi 500.000 ₫, 3 tháng, hạn 15/1/2027
- **When** lưu
- **Then** trang phòng và trang chủ hiện ưu đãi

### AC-QLPHONG-02.4

- **Given** chủ nhà bấm `Xem trước`
- **When** trước khi lưu
- **Then** thấy trang khách với dữ liệu đang sửa

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Thời gian lưu form | ≤ 800 ms p75 | Log máy chủ |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-QLPHONG-02.1 | — | Chưa có test |
| AC-QLPHONG-02.2 | — | Chưa có test |
| AC-QLPHONG-02.3 | — | Chưa có test |
| AC-QLPHONG-02.4 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-QLPHONG-02.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
