# US-PHONG-02 · Điểm nổi bật và mô tả rút gọn

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang phòng](README.md) (`/p/[slug]`) | Khách | Cao | 6A | Nháp |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Mô tả dài đẩy giá và tiện ích xuống xa; khách trên điện thoại không thấy lý do để chọn phòng này thay vì tin đăng khác.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ trang phòng → chọn giờ | tăng 15% so với nền |
| Độ sâu cuộn trung bình trang phòng | ≥ 60% |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách đọc trên điện thoại, tôi muốn thấy 3 điểm hay nhất của phòng rồi mới đến mô tả dài, để nắm ý chính mà không phải đọc cả đoạn.

## Mô tả vấn đề (sản phẩm)

Mô tả hiện hiện toàn bộ, dài, đẩy tiện ích và chi phí xuống xa. Hai điểm nổi bật hiện tại (đặt ngay, 60 phút) giống nhau ở mọi phòng nên không giúp khách phân biệt phòng.

## Hành vi

- Tối đa 3 điểm nổi bật chọn từ danh sách mã (ví dụ `ban_cong_nang_som`, `may_giat_rieng`, `bep_tach_rieng`, `dat_lich_ngay`), mỗi điểm icon + tiêu đề + 1 dòng.
- Phòng 301 mặc định có "Máy giặt riêng trong phòng".
- Mô tả hiện 6 dòng đầu, nút `Hiện thêm` mở sheet đủ nội dung, chia đoạn Phòng / Tòa nhà / Đi lại.
- Khối "Không gian trong phòng": thẻ cuộn ngang Phòng ngủ, Bếp, Ban công, Phòng tắm, mỗi thẻ 1 ảnh (ảnh đầu của khu vực đó, US-ANH-01) và 1 dòng.

## Tiêu chí chấp nhận

### AC-PHONG-02.1

- **Given** phòng có 5 mã điểm nổi bật trong dữ liệu
- **When** khách mở trang phòng
- **Then** chỉ hiện 3 điểm đầu

### AC-PHONG-02.2

- **Given** phòng 301
- **When** khách mở trang phòng
- **Then** có điểm "Máy giặt riêng trong phòng"

### AC-PHONG-02.3

- **Given** sheet mô tả đang mở
- **When** khách bấm Esc
- **Then** sheet đóng, focus về nút `Hiện thêm`

### AC-PHONG-02.4

- **Given** phòng chưa có ảnh khu vực Phòng tắm
- **When** khách xem khối "Không gian trong phòng"
- **Then** không có thẻ Phòng tắm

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
| AC-PHONG-02.4 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-PHONG-02.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
