# US-HOMNAY-04 · Khách cần theo dõi

> **Ghi chú rà soát 21/12/2026:** Chờ chủ nhà trả lời: nhắc liên hệ lại khách "đang cân nhắc" sau 3 hay 7 ngày? (code đang 7). Đề xuất: 3 ngày trong đợt ưu đãi, tối đa 5 khách trên màn Việc cần làm.
>
> **Đã chốt 22/12/2026:** nhắc liên hệ lại khách "đang cân nhắc" sau 3 ngày (code đang 7, cần đổi). Tối đa 5 khách trên màn Việc cần làm.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Quản lý: Việc cần làm](README.md) (`/quan-ly (tab đầu)`) | Quản lý | Trung bình | 6B | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách "đang cân nhắc" là nguồn cọc lớn nhất nhưng hay bị quên sau buổi xem.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ khách cân nhắc được liên hệ lại trong 3 ngày | 100% |
| Tỉ lệ cân nhắc → cọc | ≥ 25% |

## User story

Là quản lý, tôi muốn thấy khách "đang cân nhắc" lâu chưa liên hệ lại và khách đăng ký báo khi có phòng, để gọi lại đúng lúc.

## Mô tả vấn đề (sản phẩm)

Khách cân nhắc dễ bị quên; khách chờ phòng không được báo khi có phòng trống.

## Hành vi

- Liệt kê khách kết quả `considering` quá 3 ngày chưa liên hệ.
- Khi có phòng chuyển về `trong`: liệt kê khách đã đăng ký báo (US-PHONG-08) phù hợp loại phòng.
- Nút Gọi, Nhắn, Đánh dấu đã liên hệ.

## Tiêu chí chấp nhận

### AC-HOMNAY-04.1

- **Given** khách kết quả `considering`, liên hệ lần cuối 4 ngày trước
- **When** quản lý mở Việc cần làm
- **Then** khách nằm trong "Khách cần theo dõi"

### AC-HOMNAY-04.2

- **Given** quản lý bấm `Đánh dấu đã liên hệ`
- **When** lưu
- **Then** `last_contact_at` là thời điểm hiện tại và khách biến khỏi danh sách

### AC-HOMNAY-04.3

- **Given** có 8 khách cần theo dõi
- **When** quản lý xem
- **Then** hiện 5 dòng và `Xem tất cả`

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Truy vấn thêm | 0 (gộp với US-HOMNAY-01) | Đếm truy vấn Supabase trong log máy chủ cho một lượt tải trang |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-HOMNAY-04.1 | — | Chưa có test |
| AC-HOMNAY-04.2 | — | Chưa có test |
| AC-HOMNAY-04.3 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-HOMNAY-04.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
