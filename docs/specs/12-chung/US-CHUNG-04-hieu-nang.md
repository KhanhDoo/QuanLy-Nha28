# US-CHUNG-04 · Hiệu năng trang khách

> **Ghi chú rà soát 21/12/2026:** Chờ chủ nhà trả lời: bật Vercel Speed Insights không? Lighthouse có chặn deploy không? Đề xuất: bật Speed Insights; Lighthouse chạy tay, chỉ cảnh báo, không chặn deploy.
>
> **Đã chốt 22/12/2026:** không bật Vercel Speed Insights. Đo bằng Lighthouse chạy tay mỗi đợt (điện thoại, 4G mô phỏng); đạt ngưỡng là xong. Cột "Cách đo" đổi sang Lighthouse.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Yêu cầu chung toàn site](README.md) (`mọi trang`) | Khách + Quản lý | Cao | 6A | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách mở link trong app mạng xã hội trên 4G; mỗi giây chậm làm giảm tỉ lệ ở lại, phí quảng cáo bị lãng phí.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ phiên rời đi trước khi trang hiện xong | ≤ 10% |

## User story

Là khách dùng 4G yếu trong app mạng xã hội, tôi muốn trang mở nhanh, để không bỏ đi trước khi thấy ảnh.

## Mô tả vấn đề (sản phẩm)

Khách đến từ app có trình duyệt chậm; mỗi giây chậm làm giảm tỉ lệ đặt.

## Hành vi

- Ảnh qua dịch vụ ảnh có `srcset`, WebP/AVIF; ảnh đầu preload.
- Trang chủ và phòng render máy chủ, ISR 60 s, làm mới khi sửa phòng.
- Font chỉ 4 độ đậm, `display: swap`.

## Tiêu chí chấp nhận

### AC-CHUNG-04.1

- **Given** trang `/` và `/p/[slug]`
- **When** đo trên điện thoại người dùng thật
- **Then** LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 ở p75

### AC-CHUNG-04.2

- **Given** bản build mới
- **When** xem First Load JS trang phòng
- **Then** ≤ 120 KB nén

### AC-CHUNG-04.3

- **Given** mỗi lần deploy
- **When** Lighthouse CI chạy
- **Then** Performance điện thoại ≥ 90, nếu không thì báo lỗi

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| LCP | ≤ 2,5 s | Lighthouse chạy tay, điện thoại, 4G mô phỏng |
| TBT (thay INP khi đo tay) | ≤ 200 ms | Lighthouse chạy tay, điện thoại, 4G mô phỏng |
| CLS | ≤ 0,1 | Lighthouse chạy tay, điện thoại, 4G mô phỏng |
| First Load JS trang phòng | ≤ 120 KB | Báo cáo dung lượng `next build` (First Load JS) |
| Lighthouse Performance | ≥ 90 | Lighthouse CI, điện thoại, mạng 4G chậm mô phỏng |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-CHUNG-04.1 | — | Chưa có test |
| AC-CHUNG-04.2 | — | Chưa có test |
| AC-CHUNG-04.3 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-CHUNG-04.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
