# US-CHU-03 · Thẻ phòng có ảnh trượt, giá và trạng thái

> **Ghi chú rà soát 21/12/2026:** **Bỏ.** Trang chủ nay gom phòng theo loại bếp (commit 849bc24), bố cục mới đã thay thế thẻ phòng có ảnh trượt.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang chủ tòa nhà](README.md) (`/`) | Khách | Cao | 6A | Bỏ |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách phải mở từng phòng mới biết giá và khác biệt, nhiều người dừng ở phòng đầu tiên không hợp và bỏ đi.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ trang chủ → mở trang phòng | ≥ 50% |
| Số phòng khác nhau một khách mở trong một phiên | ≥ 1,5 trung bình |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách đang so các phòng, tôi muốn mỗi thẻ phòng cho xem vài ảnh, loại bếp và giá ngay trên trang chủ, để chọn phòng muốn mở mà không phải vào từng trang.

## Mô tả vấn đề (sản phẩm)

Thẻ phòng hiện chỉ có 1 ảnh, tên và trạng thái. Khách phải mở từng phòng để biết giá và khác biệt (tách bếp hay bếp trong phòng, phòng nào có máy giặt riêng).

## Hành vi

- Ảnh tỉ lệ 4:3, trượt ngang tối đa 5 ảnh, chấm vị trí ở dưới; trên máy tính có nút trước/sau khi di chuột.
- Góc trên trái: nhãn trạng thái (Còn trống / Đang giữ tới 20/12 / Đã thuê). Góc trên phải: nút tim (US-KHACH-02).
- Dưới ảnh: tên phòng, dòng tóm tắt `Tách bếp · 25 m² · máy giặt riêng`, giá `7,5 tr/tháng`; có ưu đãi thì `7 tr` đậm và `7,5 tr` gạch ngang, thêm chữ "3 tháng đầu".
- Bấm vào thẻ (ngoài nút tim, nút ảnh) mở trang phòng.
- Phòng đã thuê xếp cuối, mờ, không bấm được (giữ như hiện tại).

## Tiêu chí chấp nhận

### AC-CHU-03.1

- **Given** thẻ phòng có 5 ảnh
- **When** khách vuốt ảnh trong thẻ
- **Then** ảnh đổi và trang phòng không mở

### AC-CHU-03.2

- **Given** khách dùng bàn phím
- **When** Tab tới nút tim của phòng 201
- **Then** nút có nhãn "Lưu phòng 201" và bấm được bằng Enter

### AC-CHU-03.3

- **Given** phòng 301 có `kitchen_type = tach_rieng`, 25 m² và tiện ích `may_giat_rieng`
- **When** trang chủ hiển thị
- **Then** dòng tóm tắt là "Tách bếp · 25 m² · máy giặt riêng", lấy từ dữ liệu

### AC-CHU-03.4

- **Given** phòng có ưu đãi
- **When** trình đọc màn hình đọc giá
- **Then** giá gạch ngang được đọc là "giá gốc 7,5 triệu"

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Ảnh tải ngay mỗi thẻ | 1 ảnh | DevTools Network khi tải trang |
| Dung lượng ảnh thẻ | ≤ 60 KB WebP | Kiểm tra cỡ 400/800px |
| CLS trang chủ | ≤ 0,1 | Vercel Speed Insights, p75 điện thoại, 28 ngày |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-CHU-03.1 | — | Chưa có test |
| AC-CHU-03.2 | — | Chưa có test |
| AC-CHU-03.3 | — | Chưa có test |
| AC-CHU-03.4 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-CHU-03.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
