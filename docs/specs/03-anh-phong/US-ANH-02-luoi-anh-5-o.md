# US-ANH-02 · Lưới ảnh 5 ô trên máy tính

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Ảnh phòng](README.md) (`/p/[slug] (thư viện) và /p/[slug]/anh`) | Khách + Quản lý | Trung bình | 6C | Nháp |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Trên máy tính, trang trông như bản điện thoại phóng to, kém chuyên nghiệp hơn các trang cho thuê lớn mà khách vừa xem trước đó.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ thoát trang phòng trên máy tính | giảm 15% so với nền |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách xem trên máy tính, tôi muốn thấy nhiều ảnh cùng lúc ở đầu trang, để có cảm nhận tổng thể ngay.

## Mô tả vấn đề (sản phẩm)

Trên màn rộng ảnh trượt từng tấm lãng phí không gian.

## Hành vi

- Từ 744px: 1 ảnh lớn trái (50%) + 4 ảnh nhỏ phải lưới 2×2; tablet 1 lớn + 2 nhỏ.
- Bo 12px ở 4 góc ngoài của cả lưới. Di chuột ảnh tối nhẹ.
- Nút `Hiện tất cả ảnh` góc dưới phải mở US-ANH-03. Bấm 1 ảnh mở US-ANH-04 tại ảnh đó.
- Dưới 744px giữ ảnh trượt hiện có.

## Tiêu chí chấp nhận

### AC-ANH-02.1

- **Given** màn 1280px và phòng có 12 ảnh
- **When** khách mở trang phòng
- **Then** thấy 1 ảnh lớn trái và 4 ảnh nhỏ phải cùng nút `Hiện tất cả ảnh`

### AC-ANH-02.2

- **Given** phòng có 3 ảnh
- **When** khách mở trang phòng trên máy tính
- **Then** lưới thích nghi, không có ô trống

### AC-ANH-02.3

- **Given** khách Tab tới ảnh thứ 3 và bấm Enter
- **When** phím được bấm
- **Then** xem toàn màn hình mở tại ảnh thứ 3

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| LCP (ảnh lớn) | ≤ 2,5 s | Vercel Speed Insights, p75 điện thoại, 28 ngày |
| CLS | 0 | Lighthouse CI, điện thoại, mạng 4G chậm mô phỏng |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-ANH-02.1 | — | Chưa có test |
| AC-ANH-02.2 | — | Chưa có test |
| AC-ANH-02.3 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-ANH-02.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
