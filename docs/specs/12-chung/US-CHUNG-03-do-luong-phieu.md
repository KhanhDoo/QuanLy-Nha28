# US-CHUNG-03 · Đo lường phễu đặt lịch

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Yêu cầu chung toàn site](README.md) (`mọi trang`) | Khách + Quản lý | Trung bình | 6A | Nháp |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Không biết khách rơi ở bước nào nên không biết sửa chỗ nào trước, dễ tốn công vào thứ không quan trọng.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Phễu đủ 6 bước có số theo kênh | có trước khi bắt đầu đợt 6A đo kết quả |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](US-CHUNG-03-do-luong-phieu.md)).

## User story

Là chủ nhà, tôi muốn biết khách rơi ở bước nào (xem ảnh, chọn giờ, đăng nhập, xác nhận), để sửa đúng chỗ.

## Mô tả vấn đề (sản phẩm)

Mới có vài sự kiện; chưa thấy được phễu đầy đủ.

## Hành vi

- Thêm sự kiện: `photo_opened`, `gallery_all_opened`, `amenities_expanded`, `cost_estimated`, `date_selected`, `slot_selected`, `login_started`, `login_done`, `hold_created`, `hold_expired`, `booking_confirmed`, `favorite_added`, `share_clicked`, `message_sent`, `review_submitted`.
- Mỗi sự kiện kèm phòng và nguồn (utm).
- Báo cáo phễu: trang phòng → chọn giờ → đăng nhập → xác nhận → đến xem → đặt cọc, lọc theo nguồn.

## Tiêu chí chấp nhận

### AC-CHUNG-03.1

- **Given** khách đi hết phễu từ trang phòng tới xác nhận
- **When** kiểm tra sự kiện
- **Then** có đủ `room_viewed`, `slot_selected`, `login_started`, `login_done`, `hold_created`, `booking_confirmed` với cùng phòng và nguồn

### AC-CHUNG-03.2

- **Given** bất kỳ sự kiện nào
- **When** kiểm tra dữ liệu gửi đi
- **Then** không có họ tên, SĐT, email

### AC-CHUNG-03.3

- **Given** khách từ chối cookie không cần thiết
- **When** khách dùng trang
- **Then** không gửi sự kiện tới công cụ bên thứ ba

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Thời gian chặn thao tác do gửi sự kiện | 0 ms (`sendBeacon`) | Playwright, đo thời gian giữa hai mốc, 4G mô phỏng |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-CHUNG-03.1 | — | Chưa có test |
| AC-CHUNG-03.2 | — | Chưa có test |
| AC-CHUNG-03.3 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-CHUNG-03.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
