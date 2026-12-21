# US-CHUNG-05 · Trợ năng toàn site (WCAG 2.2 AA)

> **Ghi chú rà soát 21/12/2026:** Yêu cầu chung. Việc đầu tiên là cài axe + Playwright cho 3 luồng; kiểm tay VoiceOver/TalkBack chỉ trước đợt phát hành lớn.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Yêu cầu chung toàn site](README.md) (`mọi trang`) | Khách + Quản lý | Cao | mọi đợt | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Vi phạm trợ năng loại bỏ một phần khách (người lớn tuổi, thị lực kém) và các lỗi này thường cũng là lỗi dùng khó với mọi người.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Lỗi trợ năng mức serious/critical | 0 ở mọi lần phát hành |

## User story

Là người dùng trình đọc màn hình, chỉ dùng bàn phím hoặc phóng to chữ, tôi muốn dùng được mọi chức năng, để tự đặt lịch như mọi người.

## Mô tả vấn đề (sản phẩm)

Các màn mới (sheet, lịch, xem ảnh) dễ vi phạm trợ năng nếu không đặt yêu cầu từ đầu.

## Hành vi

- Áp dụng đầy đủ `design-system/tro-nang.md` cho mọi màn.
- Việc đầu tiên: cài axe + Playwright, chạy tự động cho 3 luồng xem phòng, đặt lịch, huỷ lịch (chưa cài).
- Kiểm thử tay VoiceOver (iPhone) và TalkBack (Android) chỉ trước đợt phát hành lớn.

## Tiêu chí chấp nhận

### AC-CHUNG-05.1

- **Given** 3 luồng xem phòng, đặt lịch, huỷ lịch
- **When** chạy axe trong Playwright
- **Then** không có lỗi serious hoặc critical

### AC-CHUNG-05.2

- **Given** trang `/` và `/p/[slug]`
- **When** chạy Lighthouse
- **Then** Accessibility ≥ 95

### AC-CHUNG-05.3

- **Given** phóng to trình duyệt 200%
- **When** khách dùng trang
- **Then** không mất nội dung hay chức năng

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Ảnh hưởng hiệu năng | không làm giảm điểm Lighthouse Performance | Lighthouse CI, điện thoại, mạng 4G chậm mô phỏng |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-CHUNG-05.1 | — | Chưa có test |
| AC-CHUNG-05.2 | — | Chưa có test |
| AC-CHUNG-05.3 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-CHUNG-05.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
