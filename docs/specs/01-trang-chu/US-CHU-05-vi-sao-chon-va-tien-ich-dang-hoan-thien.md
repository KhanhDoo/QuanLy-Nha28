# US-CHU-05 · Khối "Vì sao chọn Nhà 28" và tiện ích đang hoàn thiện

> **Ghi chú rà soát 21/12/2026:** Code đã có khối "Vì sao chọn Nhà 28" và nhóm "Đang hoàn thiện". Story chỉ còn: sửa câu "không chờ duyệt" (trái BR-26) và "Chủ nhà cho thuê trực tiếp"; mục thang máy đang tự ẩn ngày 15/3/2027, đổi thành nhắc quản lý cập nhật thay vì ẩn im lặng. Bỏ AC-CHU-05.3 (sửa nội dung trong trang quản lý).

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Trang chủ tòa nhà](README.md) (`/`) | Khách | Trung bình | 6D | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Tòa nhà mới, chủ nhà chưa có tiếng. Khách sợ tin đăng phóng đại; nếu phát hiện "có thang máy" là sai thì mất cả lượt thuê.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Kết quả xem "Không thích vì khác mô tả" | 0 lượt |

## User story

Là khách chưa biết gì về một tòa nhà mới, tôi muốn đọc nhanh vài điểm mạnh và biết thật những gì đang làm dở, để tin chủ nhà nói thật.

## Mô tả vấn đề (sản phẩm)

Khối "Vì sao chọn Nhà 28" và nhóm "Đang hoàn thiện" đã có, nhưng:

- Câu "Tự đặt giờ xem, không chờ duyệt" sai với BR-26: khách từng vắng mặt cần chủ nhà xác nhận trong 2 giờ làm việc.
- Câu "Chủ nhà cho thuê trực tiếp" chưa đúng vì người dẫn xem thường là quản lý.
- Mục thang máy, bãi xe vân tay trong nhóm "Đang hoàn thiện" tự ẩn ngày 15/3/2027 (`UPCOMING.hideAfter` trong `lib/house.ts`). Nếu tới lúc đó chưa xong thì trang lặng lẽ bỏ thông tin, khách không biết; nếu đã xong sớm thì không ai chuyển lên nhóm chính.

## Hành vi

- Khối 3–4 điểm, mỗi điểm icon 24px + tiêu đề + 1 dòng (đã có). Sửa chữ: "Không qua môi giới, chủ nhà và quản lý dẫn xem"; "Tự chọn giờ xem trên web, không cần gọi hẹn". Giữ "Phòng nào cũng có ban công", "Camera 24/7 và PCCC".
- Nhóm "Đang hoàn thiện" trong mục Tiện ích tòa nhà: Thang máy, Bãi xe vân tay, mỗi dòng ghi `Dự kiến giữa tháng 2/2027` (đã có).
- Khi trạng thái chuyển sang "có" (sửa hằng số trong `lib/house.ts`), mục chuyển lên nhóm tiện ích chính.
- **Còn thiếu:** từ ngày 15/3/2027 mà mục vẫn "đang hoàn thiện" thì không tự ẩn; thay vào đó màn Việc cần làm của quản lý hiện nhắc "Cập nhật trạng thái thang máy, bãi xe vân tay".

## Tiêu chí chấp nhận

### AC-CHU-05.1

- **Given** thang máy có trạng thái `dang_hoan_thien`, dự kiến 15/2/2027
- **When** khách mở bất kỳ trang nào
- **Then** không có chữ "Có thang máy"; nhóm "Đang hoàn thiện" ghi "Thang máy · Dự kiến giữa tháng 2/2027"

### AC-CHU-05.2

- **Given** trạng thái thang máy trong `lib/house.ts` đổi sang `co`
- **When** khách tải lại trang chủ
- **Then** thang máy nằm ở nhóm tiện ích chính

### AC-CHU-05.4

- **Given** khách mở trang chủ
- **When** đọc khối "Vì sao chọn Nhà 28"
- **Then** không có chữ "không chờ duyệt" và "Chủ nhà cho thuê trực tiếp"

### AC-CHU-05.5

- **Given** hôm nay là 16/3/2027 và thang máy vẫn `dang_hoan_thien`
- **When** quản lý mở Việc cần làm
- **Then** có nhắc cập nhật trạng thái thang máy; trang khách vẫn hiện mục thang máy trong nhóm "Đang hoàn thiện"

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| JS thêm phía khách | 0 KB | Báo cáo dung lượng `next build` (First Load JS) |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-CHU-05.1 | — | Chưa có test |
| AC-CHU-05.2 | — | Chưa có test |
| AC-CHU-05.4 | — | Chưa có test |
| AC-CHU-05.5 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-CHU-05.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
