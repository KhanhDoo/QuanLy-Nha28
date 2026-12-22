# US-PHONG-04 · Chi phí hằng tháng và ước tính tháng đầu

> **Ghi chú rà soát 21/12/2026:** Code đã có bảng đơn giá và công cụ ước tính tháng đầu. AC-PHONG-04.2 chọn cách code đang làm: phòng chưa nhập giá điện thì ẩn công cụ ước tính, chỉ hiện bảng đơn giá. Việc còn lại: viết test theo mã AC rồi đánh `Xong`.
>
> **Cập nhật sau PR 37:** chủ nhà đã bỏ khối "Ước tính cho bạn" trên trang phòng, chỉ giữ bảng chi phí. Phần ước tính tháng đầu (AC-PHONG-04.1, 04.2) không còn làm; story chỉ còn bảng chi phí.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang phòng](README.md) (`/p/[slug]`) | Khách | Cao | 6A | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách sợ chi phí ẩn; người không chuẩn bị đủ tiền tháng đầu đi xem xong không cọc được, tốn công quản lý.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ khách đặt cọc / khách đã xem | ≥ 40% |
| Khách thích phòng nhưng không cọc vì tiền | đếm theo tuần (quản lý ghi khi ghi kết quả xem) |

## User story

Là khách, tôi muốn biết tháng đầu phải chuẩn bị bao nhiêu tiền và mỗi tháng tốn khoảng bao nhiêu, để chắc mình kham được trước khi đi xem.

## Mô tả vấn đề (sản phẩm)

Bảng chi phí hiện liệt kê đơn giá (điện 3.500đ/số, nước 100k/người…) nhưng khách phải tự cộng. Tiền cọc nằm ở thanh dưới, dễ bỏ sót.

## Hành vi

- Bảng đơn giá giữ như hiện tại (Internet, gửi xe ẩn khi để trống).
- Công cụ ước tính: chọn số người (1–3) và mức dùng điện (Ít ~100 số / Vừa ~200 số / Nhiều ~300 số).
- Kết quả hai dòng: **Tháng đầu** = cọc + tiền thuê tháng 1 (giá ưu đãi nếu có) + dịch vụ + nước + điện ước tính; **Hằng tháng** = thuê + dịch vụ + nước + điện. Có ưu đãi thì thêm dòng "Từ tháng 4".
- Ghi chú dưới: "Ước tính. Tiền điện tính theo đồng hồ thực tế."
- Phòng chưa nhập đơn giá điện: ẩn công cụ ước tính, chỉ hiện bảng đơn giá (không tính điện bằng 0).

## Tiêu chí chấp nhận

### AC-PHONG-04.1

- **Given** phòng 201 có ưu đãi giảm 500.000 ₫ trong 3 tháng, chọn 2 người, mức điện Vừa (200 số)
- **When** công cụ tính
- **Then** Tháng đầu = 7.500.000 + 7.000.000 + 100.000 + 200.000 + 700.000 = 15.500.000 ₫

### AC-PHONG-04.2

- **Given** phòng chưa nhập đơn giá điện
- **When** khách mở trang phòng
- **Then** không hiện công cụ ước tính, chỉ hiện bảng đơn giá; không có con số tính điện bằng 0

### AC-PHONG-04.3

- **Given** khách đổi từ 2 người sang 3 người
- **When** lựa chọn thay đổi
- **Then** kết quả cập nhật ngay và được đọc qua `aria-live=polite`

### AC-PHONG-04.4

- **Given** phòng có ưu đãi 3 tháng
- **When** công cụ tính
- **Then** có thêm dòng "Từ tháng 4" với giá gốc

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Dung lượng component | ≤ 3 KB nén | Báo cáo dung lượng `next build` (First Load JS) |
| INP khi đổi lựa chọn | ≤ 100 ms | Playwright, đo thời gian giữa hai mốc, 4G mô phỏng |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-PHONG-04.1 | — | Không làm (chủ nhà bỏ 21/12/2026) |
| AC-PHONG-04.2 | — | Không làm (chủ nhà bỏ 21/12/2026) |
| AC-PHONG-04.3 | — | Không làm (chủ nhà bỏ 21/12/2026) |
| AC-PHONG-04.4 | — | Không làm (chủ nhà bỏ 21/12/2026) |

Đặt mã AC vào tên test, ví dụ `test('AC-PHONG-04.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
