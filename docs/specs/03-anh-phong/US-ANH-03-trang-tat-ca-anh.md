# US-ANH-03 · Trang tất cả ảnh theo khu vực

> **Ghi chú rà soát 21/12/2026:** **Hoãn.** Mỗi phòng khoảng 10 ảnh, sheet ảnh hiện tại đủ dùng.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Ảnh phòng](README.md) (`/p/[slug] (thư viện) và /p/[slug]/anh`) | Khách + Quản lý | Trung bình | 6C | Hoãn |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Khách muốn xem kỹ bếp, phòng tắm trước khi mất công đi xem; xem ảnh lẫn lộn làm họ hỏi lại hoặc bỏ qua.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Tỉ lệ khách mở trang tất cả ảnh → đặt lịch | cao hơn khách không mở |
| Câu hỏi "cho xem thêm ảnh" qua tin nhắn | giảm 50% |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là khách, tôi muốn xem hết ảnh theo từng khu vực, để biết bếp trông thế nào, phòng tắm ra sao mà không lướt lẫn lộn.

## Mô tả vấn đề (sản phẩm)

Ảnh trượt hiện xếp liên tục, không biết ảnh nào là khu vực nào.

## Hành vi

- Trang `/p/[slug]/anh`: hàng chip khu vực dính ở trên; bấm chip cuộn tới nhóm.
- Mỗi nhóm: tiêu đề, số ảnh, lưới ảnh (1 cột điện thoại, 2 cột máy tính).
- Nút đóng/quay lại về trang phòng đúng vị trí cũ.

## Tiêu chí chấp nhận

### AC-ANH-03.1

- **Given** khách mở thẳng `/p/phong-201/anh` từ link chia sẻ
- **When** trang tải
- **Then** thấy đủ ảnh chia nhóm, có nút về trang phòng

### AC-ANH-03.2

- **Given** khách bấm chip `Bếp`
- **When** chip được bấm
- **Then** trang cuộn tới nhóm Bếp

### AC-ANH-03.3

- **Given** khách cuộn tới nhóm Ban công
- **When** nhóm vào màn hình
- **Then** chip `Ban công` được đánh dấu

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Ảnh tải ngay | chỉ ảnh trong màn đầu | DevTools Network |
| LCP | ≤ 2,5 s | Vercel Speed Insights, p75 điện thoại, 28 ngày |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-ANH-03.1 | — | Chưa có test |
| AC-ANH-03.2 | — | Chưa có test |
| AC-ANH-03.3 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-ANH-03.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
