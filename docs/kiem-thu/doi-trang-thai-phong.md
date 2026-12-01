# Test case · Đổi trạng thái phòng ảnh hưởng lịch hẹn của khách

**Bối cảnh:** khi phòng chuyển sang *Đã thuê / Đang sửa / Đang giữ*, lịch hẹn của khách bị huỷ hoặc tạm hoãn.
Quản lý phải biết **ai** bị ảnh hưởng để báo — kể cả khách được đặt giúp qua điện thoại (không có email).

**Dữ liệu chuẩn bị:** Phòng 302 có (A) lịch khách tự đặt qua web (có email), (B) lịch quản lý đặt giúp khách gọi điện
(không email), (C) một lịch đã qua giờ. Phòng 205 có (D) lịch khách tự đặt.

| Mã | Tình huống | Bước | Kết quả mong đợi | Lần chạy 01/12/2026 |
|---|---|---|---|---|
| TC-01 | Đánh dấu Đã thuê | Phòng 302 → Trạng thái → Đã thuê → Lưu | Báo "2 lịch đã huỷ… Xem danh sách Khách cần báo" | ĐẠT |
| TC-02 | Danh sách khách bị ảnh hưởng | Xem trang Phòng 302 | Mục **Khách cần báo** liệt kê A và B: tên, SĐT, giờ, lý do | ĐẠT |
| TC-03 | Khách không có email | Xem nhãn từng khách | A: "Đã email khách"; B: **"Không có email — cần gọi"** | ĐẠT |
| TC-04 | Không bị bỏ sót | Mở Việc cần làm | Nhóm **Khách cần báo** ở đầu trang; số trên tab tăng | ĐẠT |
| TC-05 | Lịch đã qua giờ | Kiểm tra lịch C | C **không** bị huỷ | ĐẠT |
| TC-06 | Khách thấy lý do | Khách A mở chi tiết lịch | "Lịch bị huỷ: Phòng đã cho thuê", **không** có nút "Đặt lại", có "Nhắn quản lý" | ĐẠT |
| TC-07 | Danh sách lịch của khách | Khách A mở Lịch hẹn | Dòng lịch ghi "Đã huỷ · Phòng đã cho thuê" | ĐẠT |
| TC-08 | Mở lại đường dẫn | Khách A mở /p/phong-302 | "Đường dẫn đã tắt" | ĐẠT |
| TC-09a | Nhắc phải gọi | Quản lý mở chi tiết lịch B | Thẻ đỏ "Khách KHÔNG có email — cần gọi hoặc nhắn Zalo" | ĐẠT |
| TC-09 | Đánh dấu đã báo | Bấm **✓ Đã báo khách** | Hiện "Đã báo khách lúc HH:MM dd/mm/yyyy" | ĐẠT |
| TC-10 | Rời danh sách | Mở Việc cần làm | B biến mất khỏi "Khách cần báo"; A (chưa báo) vẫn còn | ĐẠT |
| TC-11 | Truy vết | Xem nhật ký | Có dòng "Đã báo khách" kèm tên người báo | ĐẠT |
| TC-12 | Đang giữ | Phòng 205 → Đang giữ tới ngày của lịch D | D thành "Tạm hoãn", nằm trong "Khách cần báo" | ĐẠT |
| TC-13 | Trống lại | Phòng 205 → Còn trống | D khôi phục (về nhóm Sắp tới, khách nhận email), rời "Khách cần báo" | ĐẠT |
| TC-14 | Đang sửa | Phòng 205 → Đang sửa | D bị huỷ; khách thấy "Phòng tạm ngừng để sửa chữa" | ĐẠT |

**Kiểm thử bổ sung ở tầng cơ sở dữ liệu** (`npm run test:db`): giữ phòng tạm hoãn đúng ngày; khách không đặt được ngày
đang giữ; hết ngày giữ tự về còn trống; lịch bị huỷ vì đã thuê nằm trong "cần báo" tới khi đánh dấu, ghi người báo.

**Chưa tự động được (cần thử tay):** Telegram gửi danh sách "📣 … Cần báo N khách" cho quản lý; email tới hộp thư thật
(cần xác minh tên miền Resend).
