# US-ANH-04 · Xem ảnh toàn màn hình

> **Ghi chú rà soát 21/12/2026:** Chưa có xem ảnh toàn màn hình. Thêm AC-ANH-04.5 "bấm ảnh thứ n thì mở tại ảnh n" (chuyển từ US-ANH-02).

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Ảnh phòng](README.md) (`/p/[slug] (thư viện) và /p/[slug]/anh`) | Khách + Quản lý | Trung bình | 6C | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Ảnh nhỏ không đủ để khách tin chất lượng hoàn thiện; khách cẩn thận (nhóm A) cần nhìn kỹ trước khi đặt lịch.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ khách mở xem toàn màn hình → đặt lịch | cao hơn khách không mở |

## User story

Là khách, tôi muốn phóng to từng ảnh, vuốt qua lại, để nhìn kỹ chi tiết (vết tường, cửa sổ, bếp).

## Mô tả vấn đề (sản phẩm)

Hiện không có chế độ xem lớn; ảnh chỉ to bằng chiều rộng điện thoại.

## Hành vi

- Nền đen, ảnh vừa màn hình, bộ đếm `3 / 18`, chú thích ảnh ở dưới.
- Vuốt / phím mũi tên chuyển ảnh, chụm hai ngón phóng to, Esc hoặc nút X đóng.
- Nút trước/sau luôn có (không bắt buộc vuốt, WCAG 2.5.7).

## Tiêu chí chấp nhận

### AC-ANH-04.1

- **Given** xem toàn màn hình đang mở ở ảnh 3/18
- **When** khách bấm phím mũi tên phải
- **Then** chuyển sang ảnh 4/18

### AC-ANH-04.2

- **Given** xem toàn màn hình đang mở
- **When** khách bấm Esc
- **Then** hộp đóng và focus về ảnh đã mở

### AC-ANH-04.3

- **Given** xem toàn màn hình đang mở trên Android
- **When** khách bấm nút Back
- **Then** hộp đóng, khách vẫn ở trang phòng

### AC-ANH-04.4

- **Given** khách không vuốt được
- **When** dùng nút trước/sau
- **Then** chuyển ảnh được

### AC-ANH-04.5

- **Given** khách Tab tới ảnh thứ 3 trên trang phòng (lưới hoặc ảnh trượt)
- **When** bấm Enter hoặc bấm vào ảnh
- **Then** xem toàn màn hình mở tại ảnh thứ 3

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Thời gian chuyển ảnh kế tiếp | ≤ 200 ms (đã tải trước) | Playwright, đo thời gian giữa hai mốc, 4G mô phỏng |
| Ảnh tải trước | chỉ ảnh trước và sau | DevTools Network |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-ANH-04.1 | — | Chưa có test |
| AC-ANH-04.2 | — | Chưa có test |
| AC-ANH-04.3 | — | Chưa có test |
| AC-ANH-04.4 | — | Chưa có test |
| AC-ANH-04.5 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-ANH-04.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
