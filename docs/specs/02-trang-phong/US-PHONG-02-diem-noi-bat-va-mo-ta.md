# US-PHONG-02 · Điểm nổi bật và mô tả rút gọn

> **Ghi chú rà soát 21/12/2026:** Code đã có điểm nổi bật và mô tả rút gọn với sheet `Hiện thêm`. Story chỉ còn: sinh điểm nổi bật từ tiện ích của phòng (301 có máy giặt riêng) thay vì hai điểm giống nhau ở mọi phòng. Bỏ cột `highlights`; bỏ khối "Không gian trong phòng" và AC-PHONG-02.4 (cần nhãn khu vực ảnh của US-ANH-01, đang hoãn).

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang phòng](README.md) (`/p/[slug]`) | Khách | Cao | 6A | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Mô tả dài đẩy giá và tiện ích xuống xa; khách trên điện thoại không thấy lý do để chọn phòng này thay vì tin đăng khác.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Lượt mở trang chọn giờ (`slot_picker_viewed`) mỗi tuần | đếm theo tuần (số tuyệt đối) |
| Độ sâu cuộn trung bình trang phòng | ≥ 60% |

## User story

Là khách đọc trên điện thoại, tôi muốn thấy 3 điểm hay nhất của phòng rồi mới đến mô tả dài, để nắm ý chính mà không phải đọc cả đoạn.

## Mô tả vấn đề (sản phẩm)

Hai điểm nổi bật hiện tại (đặt ngay, 60 phút) giống nhau ở mọi phòng nên không giúp khách phân biệt phòng. Phòng 301 có máy giặt riêng nhưng không được nêu.

## Hành vi

- **Còn thiếu:** tối đa 3 điểm nổi bật sinh tự động từ tiện ích và loại bếp của phòng (ví dụ ban công, máy giặt riêng, tách bếp), mỗi điểm icon + tiêu đề + 1 dòng. Không thêm cột `highlights`.
- Phòng 301 có "Máy giặt riêng trong phòng" vì có tiện ích máy giặt riêng.
- Mô tả hiện 6 dòng đầu, nút `Hiện thêm` mở sheet đủ nội dung (đã có).

## Tiêu chí chấp nhận

### AC-PHONG-02.1

- **Given** tiện ích của phòng sinh được nhiều hơn 3 điểm nổi bật
- **When** khách mở trang phòng
- **Then** chỉ hiện 3 điểm đầu theo thứ tự ưu tiên

### AC-PHONG-02.2

- **Given** phòng 301
- **When** khách mở trang phòng
- **Then** có điểm "Máy giặt riêng trong phòng"

### AC-PHONG-02.3

- **Given** sheet mô tả đang mở
- **When** khách bấm Esc
- **Then** sheet đóng, focus về nút `Hiện thêm`

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| JS sheet trong lượt tải đầu | 0 KB (tải lười) | Báo cáo dung lượng `next build` (First Load JS) |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-PHONG-02.1 | — | Chưa có test |
| AC-PHONG-02.2 | — | Chưa có test |
| AC-PHONG-02.3 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-PHONG-02.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
