# US-ANH-02 · Lưới ảnh 5 ô trên máy tính

> **Ghi chú rà soát 21/12/2026:** Code đã có lưới ảnh trên máy tính. Story chỉ còn: sửa lưới khi phòng có ít hơn 5 ảnh. AC "bấm ảnh thứ n thì mở tại ảnh n" (AC-ANH-02.3 cũ) chuyển sang US-ANH-04 (AC-ANH-04.5).

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Ảnh phòng](README.md) (`/p/[slug] (thư viện) và /p/[slug]/anh`) | Khách + Quản lý | Trung bình | 6C | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Trên máy tính, trang trông như bản điện thoại phóng to, kém chuyên nghiệp hơn các trang cho thuê lớn mà khách vừa xem trước đó.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Phòng có ít hơn 5 ảnh hiện ô trống trên máy tính | 0 (kiểm tay ở 1280px) |

## User story

Là khách xem trên máy tính, tôi muốn thấy nhiều ảnh cùng lúc ở đầu trang, để có cảm nhận tổng thể ngay.

## Mô tả vấn đề (sản phẩm)

Lưới 1 lớn + 4 nhỏ đã có, nhưng phòng có ít hơn 5 ảnh thì lưới còn ô trống, trông như trang lỗi.

## Hành vi

- Từ 744px: 1 ảnh lớn trái (50%) + 4 ảnh nhỏ phải lưới 2×2 (đã có).
- **Còn thiếu:** ít hơn 5 ảnh thì lưới tự đổi: 1 ảnh thì một ảnh rộng; 2 ảnh thì chia đôi; 3–4 ảnh thì 1 lớn + các ảnh còn lại xếp cột phải, không để ô trống.
- Nút `Hiện tất cả ảnh` mở sheet ảnh hiện có (trang tất cả ảnh US-ANH-03 đang hoãn).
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

Đặt mã AC vào tên test, ví dụ `test('AC-ANH-02.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
