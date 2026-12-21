# Chọn giờ và đặt lịch xem

**Đường dẫn:** `/p/[slug]/chon-gio, /dang-nhap, /dat-lich/[id]` · **Phía:** Khách · **Số user story:** 6 · **Mã:** `US-DATLICH-xx`

Luồng: chọn giờ → đăng nhập nếu cần → xác nhận trong 15 phút giữ chỗ → thành công. Giữ nguyên các quy tắc đang chạy: chỉ đặt từ 4 giờ tới 7 ngày (BR-10, BR-11), giữ chỗ 15 phút, đổi/huỷ trước 2 giờ (BR-21, BR-23), tối đa 2 lần đổi (BR-24), khách từng vắng mặt cần chủ nhà xác nhận (BR-26), mỗi khách một lịch mỗi phòng (BR-39).

## User story của trang

| Mã | Tên | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|
| [US-DATLICH-01](US-DATLICH-01-chon-gio-tren-trang-phong.md) | Xem và chọn giờ trước, đăng nhập khi giữ giờ | Cao | 6A | Đang làm |
| [US-DATLICH-02](US-DATLICH-02-trang-chon-gio.md) | Trang chọn giờ chia buổi | Trung bình | 6A | Xong |
| [US-DATLICH-03](US-DATLICH-03-dang-nhap-giu-ngu-canh.md) | Đăng nhập giữ ngữ cảnh, chạy được trong app mạng xã hội | Cao | 6A | Đã duyệt |
| [US-DATLICH-04](US-DATLICH-04-man-xac-nhan.md) | Màn xác nhận có dự định ở và chính sách huỷ | Cao | 6A | Đã duyệt |
| [US-DATLICH-05](US-DATLICH-05-man-thanh-cong.md) | Màn thành công "Điều gì xảy ra tiếp theo" | Cao | 6A | Xong |
| [US-DATLICH-06](US-DATLICH-06-thong-bao-loi-giu-cho.md) | Thông báo lỗi giữ chỗ dễ hiểu | Trung bình | 6A | Đã duyệt |

[← Tất cả trang](../README.md)
