# US-QLKHACH-01 · Nguồn khách và chi phí trên mỗi lịch xem

> **Ghi chú rà soát 21/12/2026:** Phạm vi gọn: danh sách khách ở `/quan-ly/quan-tri/khach-hang` thêm cột nguồn; báo cáo Nguồn khách thêm ô nhập tiền quảng cáo theo kênh để ra chi phí trên mỗi lịch xem trước 4/1/2027. Bỏ lọc, xuất CSV và cột đánh giá; bỏ AC-QLKHACH-01.2, 01.3.

| Trang | Phía | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [Quản lý: Khách](README.md) (`/quan-ly/quan-tri/khach-hang`, `/quan-ly/quan-tri/nguon-khach`) | Quản lý | Trung bình | 6D | Đã duyệt |

## Mục tiêu kinh doanh

**Vấn đề kinh doanh:** Đang chi tiền quảng cáo và thời gian đăng bài trên nhiều kênh nhưng chưa biết kênh nào ra khách cọc thật.

**Đóng góp vào mục tiêu chung:** lấp đủ 4 phòng trống (101, 201, 301, 203) bằng khách đặt cọc trước 15/1/2027. Xem [specs/README.md](../README.md#mục-tiêu-kinh-doanh).

| Kết quả đo được | Mục tiêu |
|---|---|
| Chi phí quảng cáo trên mỗi lịch xem theo kênh | có số cho mọi kênh đang chạy |
| Ngân sách dồn vào kênh tốt nhất | từ 4/1/2027 |

## User story

Là chủ nhà, tôi muốn thấy mỗi khách đến từ kênh nào (Threads, Facebook, Chợ Tốt…) và mỗi lịch xem tốn bao nhiêu tiền quảng cáo, để dồn tiền vào kênh ra khách thật.

## Mô tả vấn đề (sản phẩm)

Nguồn khách (utm) đã ghi và báo cáo Nguồn khách đã có kết quả xem theo kênh. Còn thiếu: danh sách khách chưa có cột nguồn; chưa có chỗ nhập tiền quảng cáo nên chưa tính được chi phí trên mỗi lịch xem.

## Hành vi

- Danh sách khách (Quản trị › Khách hàng, `/quan-ly/quan-tri/khach-hang`): thêm cột nguồn, ví dụ `Nguyễn Văn A · 0901 234 567 · Facebook`.
- Báo cáo Nguồn khách (Quản trị › Nguồn khách): mỗi kênh thêm ô `Tiền quảng cáo` (đ). Có số thì hiện `100.000 đ / lịch · 150.000 đ / lượt xem` (tiền / số lịch, tiền / số lượt đã xem).
- Chỉ chủ nhà nhập được tiền quảng cáo.

## Tiêu chí chấp nhận

### AC-QLKHACH-01.1

- **Given** khách đến từ `utm_source=threads`
- **When** quản lý mở danh sách khách `/quan-ly/quan-tri/khach-hang`
- **Then** cột nguồn ghi Threads

### AC-QLKHACH-01.4

- **Given** kênh Facebook có 6 lịch, 4 lượt đã xem
- **When** chủ nhà nhập tiền quảng cáo 600.000 đ và lưu
- **Then** báo cáo ghi "100.000 đ / lịch · 150.000 đ / lượt xem"

## Performance

| Chỉ số | Mục tiêu | Cách đo |
|---|---|---|
| Thời gian tải báo cáo Nguồn khách | ≤ 1 s | Log máy chủ |
| Truy vấn thêm cho cột nguồn | 0 (gộp vào truy vấn danh sách) | Đếm truy vấn Supabase trong log máy chủ cho một lượt tải trang |

## Dữ liệu

- Bảng mới `ad_spend`: `source`, `from_date`, `to_date`, `amount_vnd` (tiền quảng cáo theo kênh). Bật RLS, không policy.

## Truy vết test

| AC | Test | Trạng thái |
|---|---|---|
| AC-QLKHACH-01.1 | — | Chưa có test |
| AC-QLKHACH-01.4 | — | Chưa có test |

Đặt mã AC vào tên test, ví dụ `test('AC-QLKHACH-01.1 …')`. Cập nhật cả bảng [truy-vet-ac.md](../truy-vet-ac.md).

## Tham chiếu

- Hệ thống thiết kế: [design-system](../../design-system/README.md)
- Quy ước chung và dữ liệu: [specs/README.md](../README.md)
