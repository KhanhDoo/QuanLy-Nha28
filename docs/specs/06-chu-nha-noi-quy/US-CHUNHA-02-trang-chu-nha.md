# US-CHUNHA-02 · Trang hồ sơ chủ nhà

> **Ghi chú rà soát 21/12/2026:** **Bỏ.** Chỉ có 1 chủ nhà, trang hồ sơ sẽ chép lại thẻ chủ nhà của US-CHUNHA-01.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Chủ nhà, nội quy và an toàn](README.md) (`/p/[slug] (mục Chủ nhà, Điều cần biết), /chu-nha, /noi-quy`) | Khách | Thấp | 6F | Bỏ |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách cẩn thận muốn kiểm chứng chủ nhà trước khi chuyển cọc hàng chục triệu.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ khách mở hồ sơ chủ nhà → đặt cọc | đo, so với khách không mở |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách cẩn thận, tôi muốn xem hồ sơ chủ nhà và mọi đánh giá về chủ nhà, để kiểm chứng trước khi đi xem.

## Mô tả vấn đề (sản phẩm)

Không có chỗ nào gom thông tin chủ nhà.

## Hành vi

- Trang `/chu-nha`: ảnh lớn, giới thiệu, ngôn ngữ, khu vực sống, các phòng đang cho thuê, đánh giá hạng mục Quản lý.

## Tiêu chí chấp nhận

### AC-CHUNHA-02.1

- **Given** chủ nhà chọn không công khai
- **When** Google truy cập `/chu-nha`
- **Then** trang có `noindex`

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| LCP | ≤ 2,5 s | Vercel Speed Insights, p75 điện thoại, 28 ngày |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-CHUNHA-02.1 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-CHUNHA-02.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
