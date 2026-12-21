# US-PHONG-09 · Phòng khác ở Nhà 28

> **Ghi chú rà soát 21/12/2026:** Chỉ duyệt phần "Phòng khác". Bỏ phần báo sai thông tin và AC-PHONG-09.2.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang phòng](README.md) (`/p/[slug]`) | Khách | Thấp | 6F | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách xem xong một phòng không hợp thì rời đi, trong khi phòng khác cùng tòa có thể hợp hơn.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ trang phòng → mở phòng khác | ≥ 10% |

## User story

Là khách xem xong một phòng, tôi muốn thấy các phòng khác cùng tòa, để so sánh và chọn phòng hợp hơn.

## Mô tả vấn đề (sản phẩm)

Trang phòng là ngõ cụt: không dẫn sang phòng khác.

## Hành vi

- Cuối trang: "Phòng khác ở Nhà 28" với thẻ phòng như trang chủ (ảnh, tên, giá, trạng thái) của các phòng còn trống khác, ưu tiên cùng loại bếp.

## Tiêu chí chấp nhận

### AC-PHONG-09.1

- **Given** khách ở trang phòng 201 và còn 3 phòng trống khác
- **When** cuộn tới cuối
- **Then** thấy tối đa 3 thẻ phòng khác, không có phòng 201

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Truy vấn thêm | 0 | Đếm truy vấn Supabase trong log máy chủ cho một lượt tải trang |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-PHONG-09.1 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-PHONG-09.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
