# US-CHU-05 · Khối "Vì sao chọn Nhà 28" và tiện ích đang hoàn thiện

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang chủ tòa nhà](README.md) (`/`) | Khách | Trung bình | 6D | Nháp |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Tòa nhà mới, chủ nhà chưa có tiếng. Khách sợ tin đăng phóng đại; nếu phát hiện "có thang máy" là sai thì mất cả lượt thuê.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Kết quả xem "Không thích vì khác mô tả" | 0 lượt |
| Tỉ lệ khách đặt lịch sau khi đọc khối này | không giảm so với nền |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách chưa biết gì về một tòa nhà mới, tôi muốn đọc nhanh vài điểm mạnh và biết thật những gì đang làm dở, để tin chủ nhà nói thật.

## Mô tả vấn đề (sản phẩm)

Khách thuê trọ hay gặp tin đăng phóng đại. Nhà 28 có thang máy và bãi xe vân tay đang hoàn thiện; nếu ghi "có" sẽ mất uy tín, nếu không ghi gì thì mất điểm cộng.

## Hành vi

- Khối 3–4 điểm, mỗi điểm icon 24px + tiêu đề + 1 dòng. Gợi ý: Chủ nhà cho thuê trực tiếp; Phòng nào cũng có ban công; Tự đặt giờ xem, không chờ duyệt; Camera 24/7 và PCCC.
- Trong mục Tiện ích tòa nhà thêm nhóm "Đang hoàn thiện": Thang máy, Bãi xe vân tay, mỗi dòng ghi `Dự kiến giữa tháng 2/2027`.
- Khi chủ nhà chuyển trạng thái sang "có", mục tự chuyển lên nhóm tiện ích chính.

## Tiêu chí chấp nhận

### AC-CHU-05.1

- **Given** thang máy có trạng thái `dang_hoan_thien`, dự kiến 15/2/2027
- **When** khách mở bất kỳ trang nào
- **Then** không có chữ "Có thang máy"; nhóm "Đang hoàn thiện" ghi "Thang máy · Dự kiến giữa tháng 2/2027"

### AC-CHU-05.2

- **Given** chủ nhà đổi trạng thái thang máy sang `co`
- **When** khách tải lại trang chủ
- **Then** thang máy nằm ở nhóm tiện ích chính

### AC-CHU-05.3

- **Given** chủ nhà sửa một điểm "Vì sao chọn Nhà 28"
- **When** lưu trong trang quản lý
- **Then** trang chủ hiện nội dung mới, không cần sửa code

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| JS thêm phía khách | 0 KB | Báo cáo dung lượng `next build` (First Load JS) |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-CHU-05.1 | — | Chưa có test |
| AC-CHU-05.2 | — | Chưa có test |
| AC-CHU-05.3 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-CHU-05.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
