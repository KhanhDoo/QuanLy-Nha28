# US-CHUNG-03 · Đo lường phễu đặt lịch

> **Ghi chú rà soát 21/12/2026:** Duyệt sau khi sửa, ưu tiên Cao, làm ngay tuần này. Đã chốt 21/12/2026: (1) phễu chỉ đo tới bước "đến xem → ưng ý"; ghi đặt cọc thuộc phần mềm chủ nhà – người thuê sắp làm, không làm trên website; trong lúc chờ, đếm "Phòng đã cọc" bằng lần phòng chuyển sang Đang giữ hoặc Đã thuê. (2) Chưa làm banner cookie; bỏ AC-CHUNG-03.3, xem lại khi website chạy thật lâu dài.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Yêu cầu chung toàn site](README.md) (`mọi trang`) | Khách + Quản lý | Cao | 6A | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Không biết khách rơi ở bước nào nên không biết sửa chỗ nào trước, dễ tốn công vào thứ không quan trọng.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Phễu 6 bước có số theo kênh | có trong tuần 21–27/12/2026 |
| Phòng đã cọc (tạm tính: lần phòng chuyển sang Đang giữ hoặc Đã thuê) | 4/4 trước 15/1/2027 |

## User story

Là chủ nhà, tôi muốn biết khách rơi ở bước nào (trang phòng, chọn giờ, đăng nhập, giữ giờ, xác nhận, đến xem), để sửa đúng chỗ.

## Mô tả vấn đề (sản phẩm)

Đã có sẵn: `room_viewed`, `slot_picker_viewed`, `login_viewed`, `slot_held`, `booking_confirmed`, cookie nguồn khách và báo cáo Nguồn khách (kết quả buổi xem theo kênh). Còn thiếu:

- Chưa có sự kiện đăng nhập xong (`login_done`).
- Nguồn (utm) chưa gắn vào mọi sự kiện, nên không lọc phễu theo kênh được.
- `autocapture` đang bật (`app/components/analytics.tsx`): chỗ nào hiện tên, SĐT trên trang có thể bị gửi đi.

## Hành vi

- Phễu 6 bước, đúng tên sự kiện trong code: `room_viewed` (trang phòng) → `slot_picker_viewed` (trang chọn giờ) → `login_viewed` (màn đăng nhập) → `login_done` (**mới**, đăng nhập xong, kèm phương thức) → `slot_held` (giữ giờ) → `booking_confirmed` (xác nhận).
- Sau xác nhận: "đến xem" và "ưng ý" lấy từ kết quả buổi xem quản lý ghi (đã có). Phễu dừng ở bước "đến xem → ưng ý".
- Mọi sự kiện kèm phòng và nguồn (`utm_source`, `utm_medium`, `utm_campaign` lấy từ cookie nguồn khách).
- Sự kiện của các story khác (ảnh, tiện ích, đánh giá, yêu thích, chia sẻ…) thuộc story đó, không làm trong story này.
- Đặt cọc: không ghi trên website. Việc ghi cọc nằm trong phần mềm chủ nhà – người thuê sắp làm; khi làm, dùng chung mã khách với website để sau này nối khoản cọc về nguồn khách. Trong lúc chờ, "Phòng đã cọc" đếm bằng lần phòng chuyển sang Đang giữ hoặc Đã thuê (đã có sẵn).
- Autocapture: mọi phần tử hiện tên hoặc SĐT (lịch hẹn, màn xác nhận, tài khoản, trang quản lý) gắn class che của PostHog (`ph-no-capture`) hoặc che chữ, để không gửi đi.
- Chưa làm banner cookie (chốt 21/12/2026).

## Tiêu chí chấp nhận

### AC-CHUNG-03.1

- **Given** khách đi hết phễu từ trang phòng tới xác nhận
- **When** kiểm tra sự kiện
- **Then** có đủ `room_viewed`, `slot_picker_viewed`, `login_viewed`, `login_done`, `slot_held`, `booking_confirmed` với cùng phòng và cùng nguồn (utm)

### AC-CHUNG-03.2

- **Given** bất kỳ sự kiện nào, kể cả sự kiện autocapture
- **When** kiểm tra dữ liệu gửi đi
- **Then** không có họ tên, SĐT, email

### AC-CHUNG-03.4

- **Given** khách đến từ `utm_source=facebook`, đã xem và quản lý ghi kết quả "Thích"
- **When** mở báo cáo phễu lọc kênh Facebook
- **Then** bước "đến xem → ưng ý" tăng 1

### AC-CHUNG-03.5

- **Given** phòng 201 chuyển từ `trong` sang Đang giữ
- **When** mở báo cáo
- **Then** số "Phòng đã cọc (tạm tính)" tăng 1; chuyển tiếp sang Đã thuê không đếm thêm lần nữa

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Chờ gửi sự kiện trước khi chuyển trang | không chờ (gửi nền, không chặn chuyển trang) | Playwright, đo thời gian giữa hai mốc, 4G mô phỏng |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-CHUNG-03.1 | — | Chưa có test |
| AC-CHUNG-03.2 | — | Chưa có test |
| AC-CHUNG-03.4 | — | Chưa có test |
| AC-CHUNG-03.5 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-CHUNG-03.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
