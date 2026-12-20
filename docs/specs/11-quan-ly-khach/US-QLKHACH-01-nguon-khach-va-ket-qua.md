# US-QLKHACH-01 · Nguồn khách, kết quả xem và đánh giá

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Quản lý: Khách](README.md) (`/quan-ly/khach`) | Quản lý | Trung bình | 6D | Nháp |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Đang chi tiền quảng cáo và thời gian đăng bài trên nhiều kênh nhưng chưa biết kênh nào ra khách cọc thật.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Chi phí quảng cáo trên mỗi lịch xem theo kênh | có số cho mọi kênh đang chạy |
| Ngân sách dồn vào kênh tốt nhất | từ 4/1/2027 |

Mốc so sánh "nền" là số đo trong 7 ngày trước khi phát hành story này (lấy từ [US-CHUNG-03](../12-chung/US-CHUNG-03-do-luong-phieu.md)).

## User story

Là chủ nhà, tôi muốn thấy mỗi khách đến từ kênh nào (Threads, Facebook, Chợ Tốt…), kết quả xem và đánh giá, để dồn sức vào kênh ra khách thật.

## Mô tả vấn đề (sản phẩm)

Nguồn khách (utm) đang ghi nhận nhưng chưa hiện cạnh từng khách.

## Hành vi

- Cột: tên, SĐT, nguồn, phòng, ngày xem, kết quả, đã đánh giá chưa, đăng ký báo phòng.
- Lọc theo nguồn và kết quả; tìm theo tên/SĐT.

## Tiêu chí chấp nhận

### AC-QLKHACH-01.1

- **Given** khách đến từ `utm_source=threads`
- **When** quản lý mở tab Khách
- **Then** cột nguồn ghi Threads

### AC-QLKHACH-01.2

- **Given** quản lý lọc nguồn Facebook và kết quả Thích
- **When** áp dụng lọc
- **Then** chỉ còn khách khớp cả hai điều kiện

### AC-QLKHACH-01.3

- **Given** chủ nhà bấm Xuất CSV
- **When** tải file
- **Then** file có đủ các cột đang hiện

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Thời gian tìm theo tên/SĐT | ≤ 300 ms | Playwright, đo thời gian giữa hai mốc, 4G mô phỏng |
| Số dòng mỗi trang | 50 | — |

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-QLKHACH-01.1 | — | Chưa có test |
| AC-QLKHACH-01.2 | — | Chưa có test |
| AC-QLKHACH-01.3 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-QLKHACH-01.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
