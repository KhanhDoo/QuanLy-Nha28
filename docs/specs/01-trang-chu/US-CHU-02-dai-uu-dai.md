# US-CHU-02 · Dải ưu đãi có hạn

> **Ghi chú rà soát 21/12/2026:** Code đã có dải ưu đãi, lấy từ hằng số `PROMO` trong `lib/house.ts`, tự ẩn sau 23:59 ngày 15/1/2027. Bỏ bảng `promotions` và AC-CHU-02.3 (ưu đãi riêng từng phòng). Việc còn lại: viết test theo mã AC rồi đánh `Xong`.
>
> **Cập nhật 22/12/2026:** ưu đãi đổi từ giảm 500.000 ₫/tháng trong 3 tháng sang giảm 2.000.000 ₫ một lần vào tháng đầu. Giá chính trên web là giá gốc, giá tháng đầu ghi ở dòng phụ.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang chủ tòa nhà](README.md) (`/`) | Khách | Cao | 6A | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Ưu đãi (giảm 2 triệu tháng đầu, cọc trước 15/1/2027) là đòn bẩy chính để lấp 4 phòng trước Tết, nhưng khách vào web không thấy nên không có lý do quyết sớm.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Số khách đặt cọc trước 15/1/2027 | 4/4 phòng |
| Tỉ lệ khách nhắc tới ưu đãi khi xem phòng | ≥ 50% (quản lý hỏi và ghi) |

## User story

Là chủ nhà, tôi muốn hiện ưu đãi (giảm 2 triệu tiền phòng tháng đầu cho khách cọc trước 15/1/2027) trên web, để khách thấy lý do đặt sớm và nội dung khớp với bài đăng.

## Mô tả vấn đề (sản phẩm)

Ưu đãi hiện chỉ có trong bài đăng mạng xã hội. Khách vào web không thấy, hoặc sau hạn bài cũ vẫn còn mà web không nói gì, gây hiểu lầm.

## Hành vi

- Ưu đãi là hằng số `PROMO` trong `lib/house.ts` (số tiền giảm vào tháng đầu, hạn cọc), áp dụng cả tòa. Đổi ưu đãi thì sửa hằng số; không làm bảng `promotions`.
- Trang chủ hiện dải ngang dưới thanh tóm tắt: `Giảm 2.000.000 ₫ tiền phòng tháng đầu · cọc trước 15/1/2027`.
- Bấm dải mở sheet điều kiện chi tiết.
- Qua 23:59 ngày hết hạn (giờ Việt Nam) dải tự ẩn, không cần ai tắt.

## Tiêu chí chấp nhận

### AC-CHU-02.1

- **Given** ưu đãi cả tòa hạn 15/1/2027 đang bật
- **When** khách mở `/` ngày 15/1/2027 lúc 23:59
- **Then** dải ưu đãi hiện đúng số tiền, chữ "tháng đầu" và hạn

### AC-CHU-02.2

- **Given** ưu đãi hạn 15/1/2027
- **When** khách mở bất kỳ trang nào lúc 00:00 ngày 16/1/2027 (giờ Việt Nam)
- **Then** không còn dải hay giá ưu đãi

### AC-CHU-02.4

- **Given** dải ưu đãi đang hiện
- **When** kiểm tra tương phản ở chế độ sáng và tối
- **Then** tỉ lệ ≥ 4,5:1 và trình đọc màn hình đọc được toàn bộ nội dung

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Độ trễ ẩn dải sau hạn | ≤ 60 s | Kiểm thử với đồng hồ giả lập |
| JS thêm phía khách | 0 KB | Báo cáo dung lượng `next build` (First Load JS) |

## Dữ liệu

- Không thêm bảng. Ưu đãi lấy từ `PROMO` trong `lib/house.ts`.

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-CHU-02.1 | — | Chưa có test |
| AC-CHU-02.2 | — | Chưa có test |
| AC-CHU-02.4 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-CHU-02.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
