# US-CHUNHA-03 · Nội quy, chính sách huỷ lịch và an toàn

> **Ghi chú rà soát 21/12/2026:** Code đã có nội quy, chính sách đổi/huỷ và an toàn. Story chỉ còn: thêm dòng cảnh báo lừa đảo cọc. Phần hút thuốc, khách ngủ lại chờ chủ nhà trả lời câu hỏi mở 2.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Chủ nhà, nội quy và an toàn](README.md) (`/p/[slug] (mục Chủ nhà, Điều cần biết), /chu-nha, /noi-quy`) | Khách | Cao | 6D | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách có thú cưng hoặc quá số người vẫn đặt lịch, làm mất giờ xem của khách phù hợp; chính sách huỷ không rõ dẫn tới huỷ muộn.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Lịch xem của khách không hợp nội quy | 0 lượt |
| Tỉ lệ huỷ muộn | ≤ 10% |

## User story

Là khách, tôi muốn đọc rõ nội quy (số người, thú cưng), chính sách đổi/huỷ lịch xem và các biện pháp an toàn, để không mất công đi xem một phòng không hợp.

## Mô tả vấn đề (sản phẩm)

Nội quy (số người, không thú cưng) và chính sách đổi/huỷ đã có trên web. Còn thiếu cảnh báo lừa đảo cọc trong phần An toàn, và chưa có quy định hút thuốc, khách ngủ lại.

## Hành vi

- Khối "Điều cần biết": Nội quy · An toàn · Đổi/huỷ lịch xem (đã có).
- Nội quy: tối đa 2 người lớn + 1 trẻ em; không nuôi thú cưng; giờ giấc (đã có). Hút thuốc và khách ngủ lại: chờ chủ nhà trả lời (câu hỏi mở 2), chưa ghi.
- An toàn: camera 24/7 khu vực chung, PCCC, vân tay (đang hoàn thiện). **Còn thiếu:** dòng "Đừng chuyển tiền cọc trước khi xem phòng và ký hợp đồng."
- Đổi/huỷ: trước 2 tiếng; trong 2 tiếng vẫn huỷ được nhưng ghi huỷ muộn; tối đa 2 lần đổi; vắng mặt không báo thì lần sau cần chủ nhà xác nhận (đã có).

## Tiêu chí chấp nhận

### AC-CHUNHA-03.1

- **Given** cơ sở dữ liệu cho đổi/huỷ trước 2 giờ và tối đa 2 lần đổi
- **When** khách đọc chính sách
- **Then** chữ ghi đúng 2 giờ và 2 lần

### AC-CHUNHA-03.2

- **Given** nội quy không nuôi thú cưng
- **When** khách mở sheet tiện ích
- **Then** nhóm "Không có" có "Không nuôi thú cưng"

### AC-CHUNHA-03.3

- **Given** khách mở trang phòng
- **When** cuộn tới "Điều cần biết"
- **Then** thấy 3 cột Nội quy, An toàn, Đổi/huỷ lịch xem

### AC-CHUNHA-03.4

- **Given** khách mở trang phòng
- **When** đọc phần An toàn
- **Then** có dòng "Đừng chuyển tiền cọc trước khi xem phòng và ký hợp đồng."

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| JS thêm phía khách | 0 KB | Báo cáo dung lượng `next build` (First Load JS) |

## Dữ liệu

- `building.house_rules jsonb`.

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-CHUNHA-03.1 | — | Chưa có test |
| AC-CHUNHA-03.2 | — | Chưa có test |
| AC-CHUNHA-03.3 | — | Chưa có test |
| AC-CHUNHA-03.4 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-CHUNHA-03.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
