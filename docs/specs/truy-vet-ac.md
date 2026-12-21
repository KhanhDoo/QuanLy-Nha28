# Bảng truy vết AC ↔ test

Mỗi dòng là một tiêu chí chấp nhận. Khi viết test, đặt mã AC ở đầu tên test (ví dụ `test('AC-PHONG-04.1 tháng đầu = 15.500.000 ₫', …)`), rồi điền đường dẫn file test vào cột **Test** và đổi **Trạng thái** thành `Có test, đang đỏ` hoặc `Có test, xanh`.

Tìm nhanh AC chưa có test: `grep -c "Chưa có test" truy-vet-ac.md`. Trong code: `grep -rn "AC-PHONG-04" tests/`.

Tổng: **172 AC**, hiện chưa có test.

| AC | Story | Kết quả mong đợi (Then) | Test | Trạng thái |
|---|---|---|---|---|
| AC-CHU-01.1 | [US-CHU-01](01-trang-chu/US-CHU-01-thanh-tom-tat-toa-nha.md) | dòng tóm tắt (số phòng trống, diện tích, giá "từ", khu vực) nằm trọn trong màn đầu, không cần cuộn | — | Chưa có test |
| AC-CHU-01.2 | [US-CHU-01](01-trang-chu/US-CHU-01-thanh-tom-tat-toa-nha.md) | trong vòng 60 giây số phòng trống giảm 1 và giá "từ" tính lại | — | Chưa có test |
| AC-CHU-01.3 | [US-CHU-01](01-trang-chu/US-CHU-01-thanh-tom-tat-toa-nha.md) | giá "từ" không lấy giá của các phòng đó | — | Chưa có test |
| AC-CHU-01.4 | [US-CHU-01](01-trang-chu/US-CHU-01-thanh-tom-tat-toa-nha.md) | hiện "Đã kín phòng · Để lại số để được báo khi có phòng" và không có chữ "từ … tr" | — | Chưa có test |
| AC-CHU-02.1 | [US-CHU-02](01-trang-chu/US-CHU-02-dai-uu-dai.md) | dải ưu đãi hiện đúng số tiền, số tháng và hạn | — | Chưa có test |
| AC-CHU-02.2 | [US-CHU-02](01-trang-chu/US-CHU-02-dai-uu-dai.md) | không còn dải hay giá ưu đãi | — | Chưa có test |
| AC-CHU-02.3 | [US-CHU-02](01-trang-chu/US-CHU-02-dai-uu-dai.md) | dải ghi "Ưu đãi cho phòng 201" thay vì cả tòa | — | Chưa có test |
| AC-CHU-02.4 | [US-CHU-02](01-trang-chu/US-CHU-02-dai-uu-dai.md) | tỉ lệ ≥ 4,5:1 và trình đọc màn hình đọc được toàn bộ nội dung | — | Chưa có test |
| AC-CHU-03.1 | [US-CHU-03](01-trang-chu/US-CHU-03-the-phong.md) | ảnh đổi và trang phòng không mở | — | Chưa có test |
| AC-CHU-03.2 | [US-CHU-03](01-trang-chu/US-CHU-03-the-phong.md) | nút có nhãn "Lưu phòng 201" và bấm được bằng Enter | — | Chưa có test |
| AC-CHU-03.3 | [US-CHU-03](01-trang-chu/US-CHU-03-the-phong.md) | dòng tóm tắt là "Tách bếp · 25 m² · máy giặt riêng", lấy từ dữ liệu | — | Chưa có test |
| AC-CHU-03.4 | [US-CHU-03](01-trang-chu/US-CHU-03-the-phong.md) | giá gạch ngang được đọc là "giá gốc 7,5 triệu" | — | Chưa có test |
| AC-CHU-04.1 | [US-CHU-04](01-trang-chu/US-CHU-04-loc-nhanh-phong.md) | chỉ thấy phòng tách bếp, chip `Tách bếp` đang chọn | — | Chưa có test |
| AC-CHU-04.2 | [US-CHU-04](01-trang-chu/US-CHU-04-loc-nhanh-phong.md) | danh sách lọc ngay, URL đổi thành `?bep=trong`, trang không tải lại | — | Chưa có test |
| AC-CHU-04.3 | [US-CHU-04](01-trang-chu/US-CHU-04-loc-nhanh-phong.md) | chip kế tiếp được chọn | — | Chưa có test |
| AC-CHU-04.4 | [US-CHU-04](01-trang-chu/US-CHU-04-loc-nhanh-phong.md) | chip `Còn trống` mờ và ghi `(0)` | — | Chưa có test |
| AC-CHU-04.5 | [US-CHU-04](01-trang-chu/US-CHU-04-loc-nhanh-phong.md) | đọc "Hiện 3 phòng" | — | Chưa có test |
| AC-CHU-05.1 | [US-CHU-05](01-trang-chu/US-CHU-05-vi-sao-chon-va-tien-ich-dang-hoan-thien.md) | không có chữ "Có thang máy"; nhóm "Đang hoàn thiện" ghi "Thang máy · Dự kiến giữa tháng 2/2027" | — | Chưa có test |
| AC-CHU-05.2 | [US-CHU-05](01-trang-chu/US-CHU-05-vi-sao-chon-va-tien-ich-dang-hoan-thien.md) | thang máy nằm ở nhóm tiện ích chính | — | Chưa có test |
| AC-CHU-05.3 | [US-CHU-05](01-trang-chu/US-CHU-05-vi-sao-chon-va-tien-ich-dang-hoan-thien.md) | trang chủ hiện nội dung mới, không cần sửa code | — | Chưa có test |
| AC-CHU-06.1 | [US-CHU-06](01-trang-chu/US-CHU-06-cau-hoi-thuong-gap.md) | câu trả lời mở ra, `aria-expanded` đổi thành `true` | — | Chưa có test |
| AC-CHU-06.2 | [US-CHU-06](01-trang-chu/US-CHU-06-cau-hoi-thuong-gap.md) | nhận đủ 8 câu `FAQPage`, khớp nội dung hiển thị | — | Chưa có test |
| AC-CHU-06.3 | [US-CHU-06](01-trang-chu/US-CHU-06-cau-hoi-thuong-gap.md) | câu trả lời có sẵn trong HTML | — | Chưa có test |
| AC-CHU-06.4 | [US-CHU-06](01-trang-chu/US-CHU-06-cau-hoi-thuong-gap.md) | trả lời không nuôi thú cưng, đúng thông tin gốc | — | Chưa có test |
| AC-PHONG-01.1 | [US-PHONG-01](02-trang-phong/US-PHONG-01-tom-tat-phong.md) | dòng tóm tắt là "25 m² · Tối đa 2 người lớn + 1 trẻ em · Tách bếp · Tầng 2" | — | Chưa có test |
| AC-PHONG-01.2 | [US-PHONG-01](02-trang-phong/US-PHONG-01-tom-tat-phong.md) | dòng tóm tắt bỏ mục tầng, không hiện "—" | — | Chưa có test |
| AC-PHONG-01.3 | [US-PHONG-01](02-trang-phong/US-PHONG-01-tom-tat-phong.md) | pill ghi chữ "Đang giữ tới 20/12" kèm icon, không chỉ có màu | — | Chưa có test |
| AC-PHONG-01.4 | [US-PHONG-01](02-trang-phong/US-PHONG-01-tom-tat-phong.md) | thấy tên, dòng tóm tắt và thanh dưới có giá | — | Chưa có test |
| AC-PHONG-02.1 | [US-PHONG-02](02-trang-phong/US-PHONG-02-diem-noi-bat-va-mo-ta.md) | chỉ hiện 3 điểm đầu | — | Chưa có test |
| AC-PHONG-02.2 | [US-PHONG-02](02-trang-phong/US-PHONG-02-diem-noi-bat-va-mo-ta.md) | có điểm "Máy giặt riêng trong phòng" | — | Chưa có test |
| AC-PHONG-02.3 | [US-PHONG-02](02-trang-phong/US-PHONG-02-diem-noi-bat-va-mo-ta.md) | sheet đóng, focus về nút `Hiện thêm` | — | Chưa có test |
| AC-PHONG-02.4 | [US-PHONG-02](02-trang-phong/US-PHONG-02-diem-noi-bat-va-mo-ta.md) | không có thẻ Phòng tắm | — | Chưa có test |
| AC-PHONG-03.1 | [US-PHONG-03](02-trang-phong/US-PHONG-03-tien-ich.md) | hai mục ghi "Đang hoàn thiện · dự kiến giữa tháng 2/2027" | — | Chưa có test |
| AC-PHONG-03.2 | [US-PHONG-03](02-trang-phong/US-PHONG-03-tien-ich.md) | sheet hiện đủ 18 mục chia nhóm và nhóm "Không có" ở cuối | — | Chưa có test |
| AC-PHONG-03.3 | [US-PHONG-03](02-trang-phong/US-PHONG-03-tien-ich.md) | đọc nhãn chữ, icon bị bỏ qua (`aria-hidden`) | — | Chưa có test |
| AC-PHONG-03.4 | [US-PHONG-03](02-trang-phong/US-PHONG-03-tien-ich.md) | tiện ích đó hiện ở nhóm "Khác" trong trang quản lý | — | Chưa có test |
| AC-PHONG-04.1 | [US-PHONG-04](02-trang-phong/US-PHONG-04-chi-phi-va-uoc-tinh.md) | Tháng đầu = 7.500.000 + 7.000.000 + 100.000 + 200.000 + 700.000 = 15.500.000 ₫ | — | Chưa có test |
| AC-PHONG-04.2 | [US-PHONG-04](02-trang-phong/US-PHONG-04-chi-phi-va-uoc-tinh.md) | kết quả ghi "chưa gồm điện" thay vì tính điện bằng 0 | — | Chưa có test |
| AC-PHONG-04.3 | [US-PHONG-04](02-trang-phong/US-PHONG-04-chi-phi-va-uoc-tinh.md) | kết quả cập nhật ngay và được đọc qua `aria-live=polite` | — | Chưa có test |
| AC-PHONG-04.4 | [US-PHONG-04](02-trang-phong/US-PHONG-04-chi-phi-va-uoc-tinh.md) | có thêm dòng "Từ tháng 4" với giá gốc | — | Chưa có test |
| AC-PHONG-05.1 | [US-PHONG-05](02-trang-phong/US-PHONG-05-thanh-duoi-va-uu-dai.md) | thanh dưới hiện giá ưu đãi, giá gốc gạch ngang và "Giờ trống gần nhất: Thứ 6, 17:00" | — | Chưa có test |
| AC-PHONG-05.2 | [US-PHONG-05](02-trang-phong/US-PHONG-05-thanh-duoi-va-uu-dai.md) | dòng phụ là "Chưa mở giờ xem tuần này" và nút là `Nhắn quản lý` | — | Chưa có test |
| AC-PHONG-05.3 | [US-PHONG-05](02-trang-phong/US-PHONG-05-thanh-duoi-va-uu-dai.md) | nội dung cuối không bị thanh che | — | Chưa có test |
| AC-PHONG-05.4 | [US-PHONG-05](02-trang-phong/US-PHONG-05-thanh-duoi-va-uu-dai.md) | phần tử đó không bị thanh dưới che | — | Chưa có test |
| AC-PHONG-05.5 | [US-PHONG-05](02-trang-phong/US-PHONG-05-thanh-duoi-va-uu-dai.md) | giờ đó bị bỏ qua (dưới 4 giờ, BR-10) | — | Chưa có test |
| AC-PHONG-06.1 | [US-PHONG-06](02-trang-phong/US-PHONG-06-the-dat-lich-dinh.md) | thẻ đặt lịch dính bên phải và dừng trước chân trang | — | Chưa có test |
| AC-PHONG-06.2 | [US-PHONG-06](02-trang-phong/US-PHONG-06-the-dat-lich-dinh.md) | giữ đúng giờ Thứ 6 17:00 | — | Chưa có test |
| AC-PHONG-06.3 | [US-PHONG-06](02-trang-phong/US-PHONG-06-the-dat-lich-dinh.md) | không có thẻ dính, dùng thanh dưới | — | Chưa có test |
| AC-PHONG-07.1 | [US-PHONG-07](02-trang-phong/US-PHONG-07-vi-tri-xung-quanh.md) | Kingfood hiện tên, không có số phút | — | Chưa có test |
| AC-PHONG-07.2 | [US-PHONG-07](02-trang-phong/US-PHONG-07-vi-tri-xung-quanh.md) | Google Maps mở ở tab mới với `rel=noopener` | — | Chưa có test |
| AC-PHONG-07.3 | [US-PHONG-07](02-trang-phong/US-PHONG-07-vi-tri-xung-quanh.md) | địa chỉ vào clipboard và có toast "Đã sao chép" | — | Chưa có test |
| AC-PHONG-07.4 | [US-PHONG-07](02-trang-phong/US-PHONG-07-vi-tri-xung-quanh.md) | không có số phòng hay tầng trên bản đồ | — | Chưa có test |
| AC-PHONG-08.1 | [US-PHONG-08](02-trang-phong/US-PHONG-08-phong-khong-dat-duoc.md) | thấy "Phòng 201 đã có người thuê" và thẻ phòng 101 đứng đầu danh sách | — | Chưa có test |
| AC-PHONG-08.2 | [US-PHONG-08](02-trang-phong/US-PHONG-08-phong-khong-dat-duoc.md) | tạo bản ghi Khách quan tâm lý do `no_room` | — | Chưa có test |
| AC-PHONG-08.3 | [US-PHONG-08](02-trang-phong/US-PHONG-08-phong-khong-dat-duoc.md) | thấy danh sách khách đã đăng ký báo phù hợp loại phòng | — | Chưa có test |
| AC-PHONG-08.4 | [US-PHONG-08](02-trang-phong/US-PHONG-08-phong-khong-dat-duoc.md) | mã 200 kèm `noindex` | — | Chưa có test |
| AC-PHONG-09.1 | [US-PHONG-09](02-trang-phong/US-PHONG-09-phong-khac-va-bao-sai.md) | thấy tối đa 3 thẻ phòng khác, không có phòng 201 | — | Chưa có test |
| AC-PHONG-09.2 | [US-PHONG-09](02-trang-phong/US-PHONG-09-phong-khac-va-bao-sai.md) | tin có nhãn "Báo sai thông tin" | — | Chưa có test |
| AC-ANH-01.1 | [US-ANH-01](03-anh-phong/US-ANH-01-nhan-khu-vuc-anh.md) | `alt` của ảnh là đúng mô tả đó | — | Chưa có test |
| AC-ANH-01.2 | [US-ANH-01](03-anh-phong/US-ANH-01-nhan-khu-vuc-anh.md) | ảnh nằm cuối nhóm "Khác" | — | Chưa có test |
| AC-ANH-01.3 | [US-ANH-01](03-anh-phong/US-ANH-01-nhan-khu-vuc-anh.md) | hiện cảnh báo "ảnh nhỏ, có thể mờ" | — | Chưa có test |
| AC-ANH-01.4 | [US-ANH-01](03-anh-phong/US-ANH-01-nhan-khu-vuc-anh.md) | có cảnh báo "Cần ít nhất 8 ảnh" | — | Chưa có test |
| AC-ANH-02.1 | [US-ANH-02](03-anh-phong/US-ANH-02-luoi-anh-5-o.md) | thấy 1 ảnh lớn trái và 4 ảnh nhỏ phải cùng nút `Hiện tất cả ảnh` | — | Chưa có test |
| AC-ANH-02.2 | [US-ANH-02](03-anh-phong/US-ANH-02-luoi-anh-5-o.md) | lưới thích nghi, không có ô trống | — | Chưa có test |
| AC-ANH-02.3 | [US-ANH-02](03-anh-phong/US-ANH-02-luoi-anh-5-o.md) | xem toàn màn hình mở tại ảnh thứ 3 | — | Chưa có test |
| AC-ANH-03.1 | [US-ANH-03](03-anh-phong/US-ANH-03-trang-tat-ca-anh.md) | thấy đủ ảnh chia nhóm, có nút về trang phòng | — | Chưa có test |
| AC-ANH-03.2 | [US-ANH-03](03-anh-phong/US-ANH-03-trang-tat-ca-anh.md) | trang cuộn tới nhóm Bếp | — | Chưa có test |
| AC-ANH-03.3 | [US-ANH-03](03-anh-phong/US-ANH-03-trang-tat-ca-anh.md) | chip `Ban công` được đánh dấu | — | Chưa có test |
| AC-ANH-04.1 | [US-ANH-04](03-anh-phong/US-ANH-04-xem-anh-toan-man-hinh.md) | chuyển sang ảnh 4/18 | — | Chưa có test |
| AC-ANH-04.2 | [US-ANH-04](03-anh-phong/US-ANH-04-xem-anh-toan-man-hinh.md) | hộp đóng và focus về ảnh đã mở | — | Chưa có test |
| AC-ANH-04.3 | [US-ANH-04](03-anh-phong/US-ANH-04-xem-anh-toan-man-hinh.md) | hộp đóng, khách vẫn ở trang phòng | — | Chưa có test |
| AC-ANH-04.4 | [US-ANH-04](03-anh-phong/US-ANH-04-xem-anh-toan-man-hinh.md) | chuyển ảnh được | — | Chưa có test |
| AC-DATLICH-01.1 | [US-DATLICH-01](04-chon-gio-dat-lich/US-DATLICH-01-chon-gio-tren-trang-phong.md) | ngày đầu có giờ được chọn sẵn và hiện tối đa 6 nút giờ | — | Chưa có test |
| AC-DATLICH-01.2 | [US-DATLICH-01](04-chon-gio-dat-lich/US-DATLICH-01-chon-gio-tren-trang-phong.md) | tạo giữ chỗ 15 phút và chuyển tới màn xác nhận | — | Chưa có test |
| AC-DATLICH-01.3 | [US-DATLICH-01](04-chon-gio-dat-lich/US-DATLICH-01-chon-gio-tren-trang-phong.md) | tự giữ giờ 17:00 và tới màn xác nhận | `tests/pending-hold.test.ts` | Có test một phần |
| AC-DATLICH-01.4 | [US-DATLICH-01](04-chon-gio-dat-lich/US-DATLICH-01-chon-gio-tren-trang-phong.md) | thấy "Giờ này vừa có người chọn" và 3 giờ gần nhất | — | Chưa có test |
| AC-DATLICH-01.5 | [US-DATLICH-01](04-chon-gio-dat-lich/US-DATLICH-01-chon-gio-tren-trang-phong.md) | đọc "Thứ 6, 19 tháng 12, 4 giờ trống" | — | Chưa có test |
| AC-DATLICH-02.1 | [US-DATLICH-02](04-chon-gio-dat-lich/US-DATLICH-02-trang-chon-gio.md) | không có tiêu đề Sáng và Chiều | — | Chưa có test |
| AC-DATLICH-02.2 | [US-DATLICH-02](04-chon-gio-dat-lich/US-DATLICH-02-trang-chon-gio.md) | cao ≥ 44px và cách nhau ≥ 8px | — | Chưa có test |
| AC-DATLICH-02.3 | [US-DATLICH-02](04-chon-gio-dat-lich/US-DATLICH-02-trang-chon-gio.md) | thấy `Nhắn quản lý để hẹn giờ khác` và `Báo tôi khi có giờ mới` | — | Chưa có test |
| AC-DATLICH-03.1 | [US-DATLICH-03](04-chon-gio-dat-lich/US-DATLICH-03-dang-nhap-giu-ngu-canh.md) | Telegram và SMS đứng trước, Google cuối kèm hướng dẫn mở bằng trình duyệt | — | Chưa có test |
| AC-DATLICH-03.2 | [US-DATLICH-03](04-chon-gio-dat-lich/US-DATLICH-03-dang-nhap-giu-ngu-canh.md) | hoàn tất và quay về đúng bước | — | Chưa có test |
| AC-DATLICH-03.3 | [US-DATLICH-03](04-chon-gio-dat-lich/US-DATLICH-03-dang-nhap-giu-ngu-canh.md) | là bàn phím số và gợi ý mã từ tin nhắn | — | Chưa có test |
| AC-DATLICH-03.4 | [US-DATLICH-03](04-chon-gio-dat-lich/US-DATLICH-03-dang-nhap-giu-ngu-canh.md) | ghi hai sự kiện `login_started` và `login_done` với phương thức `telegram` | — | Chưa có test |
| AC-DATLICH-04.1 | [US-DATLICH-04](04-chon-gio-dat-lich/US-DATLICH-04-man-xac-nhan.md) | pill màu thường; còn dưới 3 phút thì đổi màu cảnh báo | — | Chưa có test |
| AC-DATLICH-04.2 | [US-DATLICH-04](04-chon-gio-dat-lich/US-DATLICH-04-man-xac-nhan.md) | lỗi hiện dưới ô SĐT, focus nhảy tới ô đó | — | Chưa có test |
| AC-DATLICH-04.3 | [US-DATLICH-04](04-chon-gio-dat-lich/US-DATLICH-04-man-xac-nhan.md) | hiện cảnh báo nội quy tối đa 2 người lớn + 1 trẻ em, vẫn cho xác nhận | — | Chưa có test |
| AC-DATLICH-04.4 | [US-DATLICH-04](04-chon-gio-dat-lich/US-DATLICH-04-man-xac-nhan.md) | ghi "Lịch của bạn cần chủ nhà xác nhận" | — | Chưa có test |
| AC-DATLICH-04.5 | [US-DATLICH-04](04-chon-gio-dat-lich/US-DATLICH-04-man-xac-nhan.md) | thấy số người, trẻ em, ngày muốn vào ở | — | Chưa có test |
| AC-DATLICH-05.1 | [US-DATLICH-05](04-chon-gio-dat-lich/US-DATLICH-05-man-thanh-cong.md) | có 4 nút Thêm vào lịch, Chỉ đường, Nhắn quản lý, Chia sẻ và khối "Điều gì xảy ra tiếp theo" | — | Chưa có test |
| AC-DATLICH-05.2 | [US-DATLICH-05](04-chon-gio-dat-lich/US-DATLICH-05-man-thanh-cong.md) | `booking_confirmed` chỉ ghi 1 lần | — | Chưa có test |
| AC-DATLICH-05.3 | [US-DATLICH-05](04-chon-gio-dat-lich/US-DATLICH-05-man-thanh-cong.md) | vẫn hiện đúng lịch | — | Chưa có test |
| AC-DATLICH-06.1 | [US-DATLICH-06](04-chon-gio-dat-lich/US-DATLICH-06-thong-bao-loi-giu-cho.md) | thấy "Hết 15 phút giữ chỗ" và nút `Giữ lại giờ này` | — | Chưa có test |
| AC-DATLICH-06.2 | [US-DATLICH-06](04-chon-gio-dat-lich/US-DATLICH-06-thong-bao-loi-giu-cho.md) | thấy hướng dẫn gọi/nhắn quản lý, không có mã `TOO_LATE` | — | Chưa có test |
| AC-DATLICH-06.3 | [US-DATLICH-06](04-chon-gio-dat-lich/US-DATLICH-06-thong-bao-loi-giu-cho.md) | được chuyển tới lịch hiện có | — | Chưa có test |
| AC-DATLICH-06.4 | [US-DATLICH-06](04-chon-gio-dat-lich/US-DATLICH-06-thong-bao-loi-giu-cho.md) | dữ liệu đã nhập vẫn còn | — | Chưa có test |
| AC-DANHGIA-01.1 | [US-DANHGIA-01](05-danh-gia/US-DANHGIA-01-viet-danh-gia-buoi-xem.md) | khách nhận lời mời đánh giá | — | Chưa có test |
| AC-DANHGIA-01.2 | [US-DANHGIA-01](05-danh-gia/US-DANHGIA-01-viet-danh-gia-buoi-xem.md) | nhận mã 403 | — | Chưa có test |
| AC-DANHGIA-01.3 | [US-DANHGIA-01](05-danh-gia/US-DANHGIA-01-viet-danh-gia-buoi-xem.md) | không sửa được (quá 48 giờ) | — | Chưa có test |
| AC-DANHGIA-01.4 | [US-DANHGIA-01](05-danh-gia/US-DANHGIA-01-viet-danh-gia-buoi-xem.md) | chọn 4 sao, đọc "4 trên 5 sao" | — | Chưa có test |
| AC-DANHGIA-02.1 | [US-DANHGIA-02](05-danh-gia/US-DANHGIA-02-danh-gia-nguoi-o-that.md) | không được phép | — | Chưa có test |
| AC-DANHGIA-02.2 | [US-DANHGIA-02](05-danh-gia/US-DANHGIA-02-danh-gia-nguoi-o-that.md) | đánh giá có huy hiệu "Đang ở tại Nhà 28" | — | Chưa có test |
| AC-DANHGIA-03.1 | [US-DANHGIA-03](05-danh-gia/US-DANHGIA-03-hien-thi-danh-gia.md) | hiện "Phòng mới · Chưa đủ đánh giá", không có điểm trung bình, JSON-LD không có `AggregateRating` | — | Chưa có test |
| AC-DANHGIA-03.2 | [US-DANHGIA-03](05-danh-gia/US-DANHGIA-03-hien-thi-danh-gia.md) | hiện điểm, thanh hạng mục, 6 nhận xét và `Hiện tất cả 10 đánh giá` | — | Chưa có test |
| AC-DANHGIA-03.3 | [US-DANHGIA-03](05-danh-gia/US-DANHGIA-03-hien-thi-danh-gia.md) | cắt 4 dòng kèm `Hiện thêm` | — | Chưa có test |
| AC-DANHGIA-04.1 | [US-DANHGIA-04](05-danh-gia/US-DANHGIA-04-tra-loi-va-kiem-duyet.md) | đánh giá ở trạng thái chờ duyệt | — | Chưa có test |
| AC-DANHGIA-04.2 | [US-DANHGIA-04](05-danh-gia/US-DANHGIA-04-tra-loi-va-kiem-duyet.md) | chỉ chọn được lý do vi phạm, có bản ghi `audit_log`, khách được báo | — | Chưa có test |
| AC-DANHGIA-04.3 | [US-DANHGIA-04](05-danh-gia/US-DANHGIA-04-tra-loi-va-kiem-duyet.md) | chỉ sửa được câu trả lời cũ | — | Chưa có test |
| AC-CHUNHA-01.1 | [US-CHUNHA-01](06-chu-nha-noi-quy/US-CHUNHA-01-the-chu-nha.md) | không hiện thẻ chủ nhà | — | Chưa có test |
| AC-CHUNHA-01.2 | [US-CHUNHA-01](06-chu-nha-noi-quy/US-CHUNHA-01-the-chu-nha.md) | không hiện tỉ lệ phản hồi (dưới 10 tin) | — | Chưa có test |
| AC-CHUNHA-01.3 | [US-CHUNHA-01](06-chu-nha-noi-quy/US-CHUNHA-01-the-chu-nha.md) | hiện tỉ lệ phản hồi 90% | — | Chưa có test |
| AC-CHUNHA-02.1 | [US-CHUNHA-02](06-chu-nha-noi-quy/US-CHUNHA-02-trang-chu-nha.md) | trang có `noindex` | — | Chưa có test |
| AC-CHUNHA-03.1 | [US-CHUNHA-03](06-chu-nha-noi-quy/US-CHUNHA-03-noi-quy-chinh-sach-an-toan.md) | chữ ghi đúng 2 giờ và 2 lần | — | Chưa có test |
| AC-CHUNHA-03.2 | [US-CHUNHA-03](06-chu-nha-noi-quy/US-CHUNHA-03-noi-quy-chinh-sach-an-toan.md) | nhóm "Không có" có "Không nuôi thú cưng" | — | Chưa có test |
| AC-CHUNHA-03.3 | [US-CHUNHA-03](06-chu-nha-noi-quy/US-CHUNHA-03-noi-quy-chinh-sach-an-toan.md) | thấy 3 cột Nội quy, An toàn, Đổi/huỷ lịch xem | — | Chưa có test |
| AC-KHACH-01.1 | [US-KHACH-01](07-tai-khoan-khach/US-KHACH-01-lich-hen-cua-toi.md) | tab Sắp tới có 1 thẻ, tab Đã qua có 2 thẻ với nút `Viết đánh giá` | — | Chưa có test |
| AC-KHACH-01.2 | [US-KHACH-01](07-tai-khoan-khach/US-KHACH-01-lich-hen-cua-toi.md) | nút Đổi/Huỷ thay bằng Gọi/Nhắn quản lý | — | Chưa có test |
| AC-KHACH-02.1 | [US-KHACH-02](07-tai-khoan-khach/US-KHACH-02-yeu-thich.md) | hai phòng có trong `/yeu-thich`, không trùng | — | Chưa có test |
| AC-KHACH-02.2 | [US-KHACH-02](07-tai-khoan-khach/US-KHACH-02-yeu-thich.md) | toast `role=status` "Đã lưu · Xem danh sách" | — | Chưa có test |
| AC-KHACH-02.3 | [US-KHACH-02](07-tai-khoan-khach/US-KHACH-02-yeu-thich.md) | thẻ ghi "Vừa được thuê" | — | Chưa có test |
| AC-KHACH-03.1 | [US-KHACH-03](07-tai-khoan-khach/US-KHACH-03-chia-se-phong.md) | sheet có Sao chép link, Zalo, Messenger, Telegram | — | Chưa có test |
| AC-KHACH-03.2 | [US-KHACH-03](07-tai-khoan-khach/US-KHACH-03-chia-se-phong.md) | có `utm_source=share` | — | Chưa có test |
| AC-KHACH-04.1 | [US-KHACH-04](07-tai-khoan-khach/US-KHACH-04-so-sanh-phong.md) | bảng có giá, ưu đãi, loại bếp, tầng, máy giặt, ban công, tổng tháng đầu, giờ gần nhất; dòng khác nhau được tô | — | Chưa có test |
| AC-KHACH-04.2 | [US-KHACH-04](07-tai-khoan-khach/US-KHACH-04-so-sanh-phong.md) | cột tên dính bên trái | — | Chưa có test |
| AC-HOMNAY-01.1 | [US-HOMNAY-01](08-quan-ly-hom-nay/US-HOMNAY-01-man-hom-nay.md) | thấy tab Hôm nay với `aria-current=page` | — | Chưa có test |
| AC-HOMNAY-01.2 | [US-HOMNAY-01](08-quan-ly-hom-nay/US-HOMNAY-01-man-hom-nay.md) | đầu màn ghi "3 lịch xem hôm nay" và 3 dòng theo giờ | — | Chưa có test |
| AC-HOMNAY-01.3 | [US-HOMNAY-01](08-quan-ly-hom-nay/US-HOMNAY-01-man-hom-nay.md) | kết quả được lưu, không phải mở trang chi tiết | — | Chưa có test |
| AC-HOMNAY-01.4 | [US-HOMNAY-01](08-quan-ly-hom-nay/US-HOMNAY-01-man-hom-nay.md) | thấy "Hôm nay không có lịch xem" và số giờ rảnh đang mở | — | Chưa có test |
| AC-HOMNAY-02.1 | [US-HOMNAY-02](08-quan-ly-hom-nay/US-HOMNAY-02-can-lam-ngay.md) | lịch nằm trong "Cần làm ngay" kèm "Còn 50 phút" | — | Chưa có test |
| AC-HOMNAY-02.2 | [US-HOMNAY-02](08-quan-ly-hom-nay/US-HOMNAY-02-can-lam-ngay.md) | tin nằm trong "Cần làm ngay" | — | Chưa có test |
| AC-HOMNAY-02.3 | [US-HOMNAY-02](08-quan-ly-hom-nay/US-HOMNAY-02-can-lam-ngay.md) | việc biến mất và huy hiệu đổi từ 3 thành 2 | — | Chưa có test |
| AC-HOMNAY-03.1 | [US-HOMNAY-03](08-quan-ly-hom-nay/US-HOMNAY-03-canh-bao-het-lich-ranh.md) | thấy "Phòng 203 chỉ mở lịch tới … (còn 2 ngày)" và nút `Mở thêm` | — | Chưa có test |
| AC-HOMNAY-03.2 | [US-HOMNAY-03](08-quan-ly-hom-nay/US-HOMNAY-03-canh-bao-het-lich-ranh.md) | không có cảnh báo cho phòng 201 | — | Chưa có test |
| AC-HOMNAY-03.3 | [US-HOMNAY-03](08-quan-ly-hom-nay/US-HOMNAY-03-canh-bao-het-lich-ranh.md) | cảnh báo dùng ngưỡng 5 ngày | — | Chưa có test |
| AC-HOMNAY-03.4 | [US-HOMNAY-03](08-quan-ly-hom-nay/US-HOMNAY-03-canh-bao-het-lich-ranh.md) | có dòng cảnh báo phòng đó | — | Chưa có test |
| AC-HOMNAY-04.1 | [US-HOMNAY-04](08-quan-ly-hom-nay/US-HOMNAY-04-khach-can-theo-doi.md) | khách nằm trong "Khách cần theo dõi" | — | Chưa có test |
| AC-HOMNAY-04.2 | [US-HOMNAY-04](08-quan-ly-hom-nay/US-HOMNAY-04-khach-can-theo-doi.md) | `last_contact_at` là thời điểm hiện tại và khách biến khỏi danh sách | — | Chưa có test |
| AC-HOMNAY-04.3 | [US-HOMNAY-04](08-quan-ly-hom-nay/US-HOMNAY-04-khach-can-theo-doi.md) | hiện 5 dòng và `Xem tất cả` | — | Chưa có test |
| AC-LICH-01.1 | [US-LICH-01](09-quan-ly-lich/US-LICH-01-lich-theo-phong.md) | hàng phòng 201 ghi "Mở tới 24/12" | — | Chưa có test |
| AC-LICH-01.2 | [US-LICH-01](09-quan-ly-lich/US-LICH-01-lich-theo-phong.md) | hàng phòng 203 có chữ cảnh báo | — | Chưa có test |
| AC-LICH-01.3 | [US-LICH-01](09-quan-ly-lich/US-LICH-01-lich-theo-phong.md) | cột tên phòng dính bên trái | — | Chưa có test |
| AC-LICH-01.4 | [US-LICH-01](09-quan-ly-lich/US-LICH-01-lich-theo-phong.md) | đọc "Phòng 201, thứ 6 19/12, 3 giờ rảnh, 1 lịch" | — | Chưa có test |
| AC-LICH-02.1 | [US-LICH-02](09-quan-ly-lich/US-LICH-02-sua-gio-ranh-tu-o-lich.md) | không có nút sửa giờ | — | Chưa có test |
| AC-LICH-02.2 | [US-LICH-02](09-quan-ly-lich/US-LICH-02-sua-gio-ranh-tu-o-lich.md) | không xoá được | — | Chưa có test |
| AC-LICH-02.3 | [US-LICH-02](09-quan-ly-lich/US-LICH-02-sua-gio-ranh-tu-o-lich.md) | ô lịch cập nhật ngay và có bản ghi `audit_log` | — | Chưa có test |
| AC-QLPHONG-01.1 | [US-QLPHONG-01](10-quan-ly-phong/US-QLPHONG-01-diem-hoan-thien-tin-dang.md) | điểm là 100% và không có checklist | — | Chưa có test |
| AC-QLPHONG-01.2 | [US-QLPHONG-01](10-quan-ly-phong/US-QLPHONG-01-diem-hoan-thien-tin-dang.md) | điểm 80% và checklist có dòng "Mở giờ xem 7 ngày tới" dẫn tới trang mở lịch | — | Chưa có test |
| AC-QLPHONG-02.1 | [US-QLPHONG-02](10-quan-ly-phong/US-QLPHONG-02-form-phong-mo-rong.md) | lỗi "Tối đa 50 ký tự" hiện dưới ô | — | Chưa có test |
| AC-QLPHONG-02.2 | [US-QLPHONG-02](10-quan-ly-phong/US-QLPHONG-02-form-phong-mo-rong.md) | ô giá bị khoá | — | Chưa có test |
| AC-QLPHONG-02.3 | [US-QLPHONG-02](10-quan-ly-phong/US-QLPHONG-02-form-phong-mo-rong.md) | trang phòng và trang chủ hiện ưu đãi | — | Chưa có test |
| AC-QLPHONG-02.4 | [US-QLPHONG-02](10-quan-ly-phong/US-QLPHONG-02-form-phong-mo-rong.md) | thấy trang khách với dữ liệu đang sửa | — | Chưa có test |
| AC-QLPHONG-03.1 | [US-QLPHONG-03](10-quan-ly-phong/US-QLPHONG-03-so-lieu-tung-phong.md) | thẻ phòng 201 ghi 50 lượt xem, 3 lịch, 6% | — | Chưa có test |
| AC-QLKHACH-01.1 | [US-QLKHACH-01](11-quan-ly-khach/US-QLKHACH-01-nguon-khach-va-ket-qua.md) | cột nguồn ghi Threads | — | Chưa có test |
| AC-QLKHACH-01.2 | [US-QLKHACH-01](11-quan-ly-khach/US-QLKHACH-01-nguon-khach-va-ket-qua.md) | chỉ còn khách khớp cả hai điều kiện | — | Chưa có test |
| AC-QLKHACH-01.3 | [US-QLKHACH-01](11-quan-ly-khach/US-QLKHACH-01-nguon-khach-va-ket-qua.md) | file có đủ các cột đang hiện | — | Chưa có test |
| AC-CHUNG-01.1 | [US-CHUNG-01](12-chung/US-CHUNG-01-seo-du-lieu-cau-truc.md) | không lỗi; có `Apartment`, `Offer`, `Place` | — | Chưa có test |
| AC-CHUNG-01.2 | [US-CHUNG-01](12-chung/US-CHUNG-01-seo-du-lieu-cau-truc.md) | có `noindex` | — | Chưa có test |
| AC-CHUNG-01.3 | [US-CHUNG-01](12-chung/US-CHUNG-01-seo-du-lieu-cau-truc.md) | điểm SEO ≥ 95 | — | Chưa có test |
| AC-CHUNG-02.1 | [US-CHUNG-02](12-chung/US-CHUNG-02-anh-chia-se-co-gia.md) | ảnh xem trước có giá mới | — | Chưa có test |
| AC-CHUNG-03.1 | [US-CHUNG-03](12-chung/US-CHUNG-03-do-luong-phieu.md) | có đủ `room_viewed`, `slot_selected`, `login_started`, `login_done`, `hold_created`, `booking_confirmed` với cùng phòng và nguồn | — | Chưa có test |
| AC-CHUNG-03.2 | [US-CHUNG-03](12-chung/US-CHUNG-03-do-luong-phieu.md) | không có họ tên, SĐT, email | — | Chưa có test |
| AC-CHUNG-03.3 | [US-CHUNG-03](12-chung/US-CHUNG-03-do-luong-phieu.md) | không gửi sự kiện tới công cụ bên thứ ba | — | Chưa có test |
| AC-CHUNG-04.1 | [US-CHUNG-04](12-chung/US-CHUNG-04-hieu-nang.md) | LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 ở p75 | — | Chưa có test |
| AC-CHUNG-04.2 | [US-CHUNG-04](12-chung/US-CHUNG-04-hieu-nang.md) | ≤ 120 KB nén | — | Chưa có test |
| AC-CHUNG-04.3 | [US-CHUNG-04](12-chung/US-CHUNG-04-hieu-nang.md) | Performance điện thoại ≥ 90, nếu không thì báo lỗi | — | Chưa có test |
| AC-CHUNG-05.1 | [US-CHUNG-05](12-chung/US-CHUNG-05-tro-nang.md) | không có lỗi serious hoặc critical | — | Chưa có test |
| AC-CHUNG-05.2 | [US-CHUNG-05](12-chung/US-CHUNG-05-tro-nang.md) | Accessibility ≥ 95 | — | Chưa có test |
| AC-CHUNG-05.3 | [US-CHUNG-05](12-chung/US-CHUNG-05-tro-nang.md) | không mất nội dung hay chức năng | — | Chưa có test |
| AC-CHUNG-06.1 | [US-CHUNG-06](12-chung/US-CHUNG-06-ap-dung-design-system.md) | hai file giống hệt nhau | — | Chưa có test |
| AC-CHUNG-06.2 | [US-CHUNG-06](12-chung/US-CHUNG-06-ap-dung-design-system.md) | kết quả là `Đạt` | — | Chưa có test |
| AC-CHUNG-06.3 | [US-CHUNG-06](12-chung/US-CHUNG-06-ap-dung-design-system.md) | mỗi màn có đúng một nút nền vàng và không có thanh cuộn ngang | — | Chưa có test |
| AC-CHUNG-06.4 | [US-CHUNG-06](12-chung/US-CHUNG-06-ap-dung-design-system.md) | 3 luồng xem phòng, đặt lịch, huỷ lịch vẫn chạy như trước | — | Chưa có test |
