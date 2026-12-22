# US-CHUNHA-01 · Thẻ chủ nhà trên trang phòng

> **Ghi chú rà soát 21/12/2026:** Chờ chủ nhà trả lời: thẻ chủ nhà hiện tên và ảnh của ai? Có hiện quản lý dẫn xem không? (câu hỏi mở 4). Đề xuất: bản gọn chỉ tên + nút Zalo; bỏ tỉ lệ phản hồi, huy hiệu xác minh và bảng `hosts`.
>
> **Đã chốt 22/12/2026:** chủ nhà chọn bỏ khối thẻ chủ nhà. Story không làm.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Chủ nhà, nội quy và an toàn](README.md) (`/p/[slug] (mục Chủ nhà, Điều cần biết), /chu-nha, /noi-quy`) | Khách | Trung bình | 6D | Bỏ |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách sợ lừa đảo và môi giới; không thấy người thật đứng sau thì ngại đặt lịch và cọc.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ khách đặt cọc / khách đã xem | ≥ 40% |
| Khách hỏi "có phải chủ nhà không" | đếm tay theo tuần |

## User story

Là khách, tôi muốn biết ai là chủ nhà, người dẫn xem là ai và họ trả lời nhanh không, để yên tâm liên hệ.

## Mô tả vấn đề (sản phẩm)

Trang phòng không có thông tin người cho thuê. Khách không biết đang nói chuyện với chủ hay môi giới.

## Hành vi

- Dòng rút gọn dưới tóm tắt: ảnh tròn 40px + "Chủ nhà: …" + "Cho thuê trực tiếp".
- Thẻ đầy đủ ở cuối trang: ảnh, tên gọi, "Cho thuê từ 2026", huy hiệu "Đã xác minh số điện thoại", 2–3 câu giới thiệu, danh sách quản lý dẫn xem (ảnh + tên).
- Tỉ lệ phản hồi và thời gian phản hồi thường gặp tính từ `messages` 30 ngày; ẩn khi < 10 tin.
- Nút `Nhắn chủ nhà` và `Zalo`.

## Tiêu chí chấp nhận

### AC-CHUNHA-01.1

- **Given** chủ nhà có `public = false`
- **When** khách mở trang phòng
- **Then** không hiện thẻ chủ nhà

### AC-CHUNHA-01.2

- **Given** có 6 tin nhắn trong 30 ngày
- **When** khách xem thẻ chủ nhà
- **Then** không hiện tỉ lệ phản hồi (dưới 10 tin)

### AC-CHUNHA-01.3

- **Given** có 20 tin trong 30 ngày, trả lời 18
- **When** khách xem thẻ chủ nhà
- **Then** hiện tỉ lệ phản hồi 90%

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Truy vấn tính chỉ số khi tải trang | 0 (cron tính sẵn) | Đếm truy vấn Supabase trong log máy chủ cho một lượt tải trang |

## Dữ liệu

- Mở rộng `staff` hoặc bảng `hosts`: `display_name`, `photo_path`, `bio`, `since_year`, `public`, `languages`.

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-CHUNHA-01.1 | — | Chưa có test |
| AC-CHUNHA-01.2 | — | Chưa có test |
| AC-CHUNHA-01.3 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-CHUNHA-01.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
