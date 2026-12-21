# US-CHUNG-01 · SEO và dữ liệu có cấu trúc

> **Ghi chú rà soát 21/12/2026:** Trang chủ đã có JSON-LD. Làm trước: `noindex` cho `/quan-ly`, `/dang-nhap`; `sitemap.xml`; `robots.txt`. Chưa thêm điểm đánh giá (`AggregateRating`) và `FAQPage`.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Yêu cầu chung toàn site](README.md) (`mọi trang`) | Khách + Quản lý | Trung bình | 6F | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Phụ thuộc hoàn toàn vào mạng xã hội và quảng cáo trả tiền; khách tìm trên Google không thấy Nhà 28.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Phiên từ tìm kiếm Google (không trả tiền) | ≥ 10% tổng phiên trong 3 tháng |

## User story

Là chủ nhà, tôi muốn người tìm "phòng có bếp Quận 2" trên Google thấy trang Nhà 28, để có khách miễn phí ngoài mạng xã hội.

## Mô tả vấn đề (sản phẩm)

Chưa có sitemap, JSON-LD; tiêu đề trang phòng chưa có từ khoá khu vực.

## Hành vi

- Làm trước: `noindex` cho trang quản lý (`/quan-ly/...`) và đăng nhập (`/dang-nhap`); `sitemap.xml` gồm `/` và các trang phòng đang bật link; `robots.txt` chặn `/quan-ly`.
- Tiêu đề trang phòng: "Phòng 201 · 25 m² ban công, tách bếp · Bình Trưng, Q2 · Nhà 28"; mô tả ≤ 160 ký tự.
- JSON-LD trang phòng: `Apartment` + `Offer` (giá tháng) + `Place` (địa chỉ, toạ độ). Trang chủ đã có JSON-LD.
- Chưa thêm `AggregateRating` (chưa có đánh giá thật) và `FAQPage` (xem US-CHU-06).

## Tiêu chí chấp nhận

### AC-CHUNG-01.1

- **Given** trang phòng 201
- **When** chạy Rich Results Test
- **Then** không lỗi; có `Apartment`, `Offer`, `Place`

### AC-CHUNG-01.2

- **Given** trang `/quan-ly` và `/dang-nhap`
- **When** xem thẻ meta
- **Then** cả hai có `noindex`

### AC-CHUNG-01.3

- **Given** trang `/` và `/p/phong-201`
- **When** chạy Lighthouse
- **Then** điểm SEO ≥ 95

### AC-CHUNG-01.4

- **Given** site đã phát hành
- **When** mở `/sitemap.xml` và `/robots.txt`
- **Then** sitemap có `/` và các trang phòng đang bật link, không có `/quan-ly`; robots chặn `/quan-ly`

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| JS cho JSON-LD | 0 KB | Báo cáo dung lượng `next build` (First Load JS) |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-CHUNG-01.1 | — | Chưa có test |
| AC-CHUNG-01.2 | — | Chưa có test |
| AC-CHUNG-01.3 | — | Chưa có test |
| AC-CHUNG-01.4 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-CHUNG-01.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
