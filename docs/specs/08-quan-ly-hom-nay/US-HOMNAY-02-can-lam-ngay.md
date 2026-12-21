# US-HOMNAY-02 · "Cần làm ngay" và huy hiệu số

> **Ghi chú rà soát 21/12/2026:** Code đã có khối việc gấp (gọi nhắc, lịch chờ duyệt) và huy hiệu trên tab Việc cần làm. Story chỉ còn: đưa tin khách chưa trả lời quá 30 phút vào huy hiệu; chip "Còn X phút" trên việc gọi nhắc. Bỏ mục đánh giá chờ duyệt (gói đánh giá hoãn).

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Quản lý: Việc cần làm](README.md) (`/quan-ly (tab đầu)`) | Quản lý | Cao | 6B | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Tin nhắn khách trả lời chậm làm khách chuyển sang tin đăng khác.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Thời gian trả lời tin nhắn khách (trung vị) | ≤ 15 phút trong giờ làm việc |
| Lịch chờ duyệt bị tự huỷ vì quá hạn | 0 |

## User story

Là quản lý, tôi muốn các việc gấp được đẩy lên đầu và có số đếm trên tab, để biết lúc nào phải xử lý ngay.

## Mô tả vấn đề (sản phẩm)

Gọi nhắc và lịch chờ duyệt đã nằm trong việc gấp. Tin nhắn khách chưa trả lời chưa được đếm vào huy hiệu, và việc gọi nhắc không cho biết còn bao lâu.

## Hành vi

- Gồm: lịch cần gọi nhắc trong 1 giờ tới; lịch chờ chủ nhà duyệt sắp hết hạn (BR-26) (đã có).
- **Còn thiếu:** tin nhắn khách chưa trả lời > 30 phút, có nút Trả lời.
- **Còn thiếu:** việc gọi nhắc có chip `Còn X phút` tới giờ xem.
- Mỗi việc có nút hành động trực tiếp (Gọi, Duyệt, Trả lời).
- Huy hiệu trên tab Việc cần làm = số việc cần làm ngay, gồm cả tin chưa trả lời.

## Tiêu chí chấp nhận

### AC-HOMNAY-02.1

- **Given** có lịch 15:00 chưa gọi nhắc và bây giờ là 14:10
- **When** quản lý mở Việc cần làm
- **Then** lịch nằm trong "Cần làm ngay" kèm "Còn 50 phút"

### AC-HOMNAY-02.2

- **Given** tin khách chưa trả lời 40 phút
- **When** quản lý mở Việc cần làm
- **Then** tin nằm trong "Cần làm ngay"

### AC-HOMNAY-02.3

- **Given** có 3 việc cần làm ngay
- **When** quản lý trả lời 1 tin
- **Then** việc biến mất và huy hiệu đổi từ 3 thành 2

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Truy vấn riêng cho huy hiệu | 0 | Đếm truy vấn Supabase trong log máy chủ cho một lượt tải trang |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-HOMNAY-02.1 | — | Chưa có test |
| AC-HOMNAY-02.2 | — | Chưa có test |
| AC-HOMNAY-02.3 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-HOMNAY-02.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
