# Nhà 28 · Spec website (user story)

> Cập nhật 21/12/2026 (rà soát 52 story). Website `quanly-nha28.vercel.app` (Next.js 14 + Supabase, Vercel).
> Lấy chuẩn trải nghiệm của Airbnb làm mẫu (thứ tự thông tin, ảnh, đặt lịch, đánh giá, trợ năng) nhưng **không dùng thương hiệu Airbnb**: không logo, tên, màu, font, câu chữ của họ.
> Mô hình của Nhà 28: khách **đặt lịch đi xem phòng**, không đặt thuê trực tuyến.

## Mục tiêu kinh doanh

**Mục tiêu chính:** lấp đủ **4 phòng trống** (101, 201, 301 tách bếp; 203 bếp trong phòng) bằng khách **đặt cọc trước 15/1/2027** (hạn ưu đãi), rồi giữ tỉ lệ lấp phòng cao với chi phí tìm khách thấp.

Mọi story phải chỉ ra nó đẩy chỉ số nào trong cây dưới đây. Story không đẩy chỉ số nào thì không làm.

| Chỉ số | Định nghĩa | Mục tiêu | Story chính |
|---|---|---|---|
| **Phòng đã cọc** | Số phòng có khách đặt cọc. Website không ghi cọc (xem mục Dữ liệu); tạm đếm lần phòng chuyển sang Đang giữ hoặc Đã thuê | 4/4 trước 15/1/2027 | tất cả |
| Tỉ lệ đã xem → cọc | Khách đặt cọc / khách đã xem phòng | ≥ 40% | US-PHONG-04, US-HOMNAY-04 |
| Tỉ lệ vắng mặt | Lịch xem khách không đến / lịch đã chốt | ≤ 15% | US-DATLICH-04, US-DATLICH-05, US-KHACH-01 |
| Lịch xem đã chốt | Số lịch `booking_confirmed` mỗi tuần, theo kênh | ≥ 10 lịch/tuần | US-PHONG-01…05, US-DATLICH-01…03 |
| Lượt xem trang phòng | Từ mọi kênh | đủ để ra ≥ 10 lịch xem/tuần | US-CHU-01, US-CHU-02, US-CHUNG-01, US-CHUNG-02 |
| Chi phí trên mỗi lịch xem | Tiền quảng cáo / lịch xem, theo kênh | giảm dần; dồn ngân sách vào kênh tốt nhất từ 4/1/2027 | US-QLKHACH-01, US-CHUNG-03 |
| Thời gian vận hành | Thời gian quản lý trả lời tin, mở lịch, gọi nhắc | trả lời ≤ 15 phút; 0 lịch quên gọi | US-HOMNAY-01…03, US-LICH-02 |

Không dùng mục tiêu "% so với nền": chỉ khoảng 10 lịch/tuần, 4 phòng, và nhiều thứ đã lên trang thật trước khi có số nền nên không đo được. Story ghi số tuyệt đối theo tuần (số lịch xem, số vắng mặt, số phòng đã cọc) hoặc kiểm tay. **US-CHUNG-03 (đo lường phễu) làm trước tiên** để có số theo kênh.

## Cách tổ chức

- Mỗi **trang web** là một thư mục; `README.md` trong thư mục liệt kê các user story của trang đó.
- Mỗi **user story** là một file `US-<TRANG>-<số>-ten.md`, gồm: Trạng thái · Mục tiêu kinh doanh (vấn đề kinh doanh + kết quả đo được) · User story · Mô tả vấn đề sản phẩm · Hành vi · Tiêu chí chấp nhận (Given/When/Then) · Performance (số đo được, kèm cách đo) · Dữ liệu (nếu cần) · Truy vết test.
- **Mã story** `US-PHONG-03`: tên trang + số thứ tự. **Mã AC** `AC-PHONG-03.2`: AC thứ 2 của story đó. Đặt mã AC ở đầu tên test trong code để dò AC nào đã có test.
- **Trạng thái story:** `Nháp` → `Đã duyệt` → `Đang làm` → `Xong`; thêm `Hoãn` (để sau, ghi điều kiện làm lại) và `Bỏ` (không làm). Story `Hoãn`/`Bỏ` vẫn giữ file, dòng đầu ghi lý do.
- **Bảng truy vết:** [truy-vet-ac.md](truy-vet-ac.md) liệt kê mọi AC và test tương ứng.
- **Mã trang:** CHU (trang chủ) · PHONG (trang phòng) · ANH (ảnh) · DATLICH (chọn giờ, đặt lịch) · DANHGIA · CHUNHA (chủ nhà, nội quy) · KHACH (tài khoản khách) · HOMNAY (màn Việc cần làm) · LICH · QLPHONG · QLKHACH · CHUNG.
- **Cách đo Performance:** Vercel Speed Insights (p75 người dùng thật), Lighthouse CI (chạy mỗi lần deploy), Playwright (thời gian thao tác), dung lượng `next build`, log máy chủ và Supabase. Tới 21/12/2026 chưa cài Speed Insights, Lighthouse CI hay Playwright (xem US-CHUNG-04, US-CHUNG-05).
- Quy tắc nghiệp vụ đang chạy (BR-xx, QL-xx) giữ nguyên; story nào đụng tới sẽ ghi mã.
- Thiết kế (chữ, icon, màu, thành phần, trợ năng, responsive) ở thư mục [design-system](../design-system/README.md).
- Bản spec gộp trước đó lưu tại [_luu-tru/spec-tong-hop-17-12-2026.md](_luu-tru/spec-tong-hop-17-12-2026.md) để tham khảo.

## Rà soát 21/12/2026

Đối chiếu 52 story với code (sau PR 36) và thông tin gốc; chủ nhà duyệt theo đề xuất ngày 21/12/2026. Kết quả:

- **Xong (2):** US-DATLICH-02, US-DATLICH-05, code đã đủ.
- **Đang làm (1):** US-DATLICH-01, khách xem và chọn giờ trước, chỉ đăng nhập khi bấm giữ giờ (đã chốt).
- **Đã duyệt (34, gồm 3 story chốt 22/12):** 7 story duyệt kèm sửa nhỏ (nhóm A); 4 story code đã có, chỉ còn viết test theo mã AC (US-CHU-02, US-PHONG-03, US-PHONG-04, US-PHONG-05); 15 story cắt còn phần thiếu; US-CHUNG-03 (nâng ưu tiên Cao, làm ngay), US-DATLICH-03 (viết lại theo Telegram), US-KHACH-03, US-QLPHONG-02, US-QLKHACH-01 (phạm vi gọn).
- **Nháp:** không còn. Ngày 22/12/2026 đã chốt US-PHONG-07, US-HOMNAY-04, US-CHUNG-04 (Đã duyệt) và bỏ US-CHUNHA-01 (thẻ chủ nhà).
- **Hoãn (8):** US-DANHGIA-01…04, US-ANH-01, US-ANH-03, US-LICH-01, US-QLPHONG-01.
- **Bỏ (7):** US-CHU-03, US-CHU-04, US-CHUNHA-01, US-CHUNHA-02, US-KHACH-02, US-KHACH-04, US-QLPHONG-03.

Mỗi story có dòng "Ghi chú rà soát 21/12/2026" ở đầu nói phần nào code đã có, phần nào còn làm, AC nào bỏ. AC bỏ đã xoá khỏi story và [truy-vet-ac.md](truy-vet-ac.md); mã AC giữ lại không đổi số. Bỏ các mục tiêu "% so với nền", thay bằng số tuyệt đối theo tuần hoặc kiểm tay. Ngưỡng cảnh báo hết lịch rảnh thống nhất 7 ngày (US-HOMNAY-03).

## Các trang

| # | Trang | Đường dẫn | Phía | Số US |
|---|---|---|---|---|
| 01 | [Trang chủ tòa nhà](01-trang-chu/README.md) | `/` | Khách | 6 |
| 02 | [Trang phòng](02-trang-phong/README.md) | `/p/[slug]` | Khách | 9 |
| 03 | [Ảnh phòng](03-anh-phong/README.md) | `/p/[slug] (thư viện) và /p/[slug]/anh` | Khách + Quản lý | 4 |
| 04 | [Chọn giờ và đặt lịch xem](04-chon-gio-dat-lich/README.md) | `/p/[slug]/chon-gio, /dang-nhap, /dat-lich/[id]` | Khách | 6 |
| 05 | [Đánh giá](05-danh-gia/README.md) | `/p/[slug] (mục đánh giá), /danh-gia/[bookingId]` | Khách + Quản lý | 4 |
| 06 | [Chủ nhà, nội quy và an toàn](06-chu-nha-noi-quy/README.md) | `/p/[slug] (mục Chủ nhà, Điều cần biết), /chu-nha, /noi-quy` | Khách | 3 |
| 07 | [Tài khoản khách: lịch hẹn, yêu thích, chia sẻ](07-tai-khoan-khach/README.md) | `/lich-hen, /yeu-thich, /tai-khoan` | Khách | 4 |
| 08 | [Quản lý: Việc cần làm](08-quan-ly-hom-nay/README.md) | `/quan-ly (tab đầu)` | Quản lý | 4 |
| 09 | [Quản lý: Lịch](09-quan-ly-lich/README.md) | `/quan-ly/lich` | Quản lý | 2 |
| 10 | [Quản lý: Phòng](10-quan-ly-phong/README.md) | `/quan-ly/phong` | Quản lý | 3 |
| 11 | [Quản lý: Khách](11-quan-ly-khach/README.md) | `/quan-ly/quan-tri/khach-hang, /quan-ly/quan-tri/nguon-khach` | Quản lý | 1 |
| 12 | [Yêu cầu chung toàn site](12-chung/README.md) | `mọi trang` | Khách + Quản lý | 6 |

Tổng: **52 user story**.

## Tất cả user story

| Mã | Tên | Trang | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|---|
| [US-CHU-01](01-trang-chu/US-CHU-01-thanh-tom-tat-toa-nha.md) | Thanh tóm tắt nhanh dưới ảnh bìa | [Trang chủ tòa nhà](01-trang-chu/README.md) | Cao | 6A | Đã duyệt |
| [US-CHU-02](01-trang-chu/US-CHU-02-dai-uu-dai.md) | Dải ưu đãi có hạn | [Trang chủ tòa nhà](01-trang-chu/README.md) | Cao | 6A | Đã duyệt |
| [US-CHU-03](01-trang-chu/US-CHU-03-the-phong.md) | Thẻ phòng có ảnh trượt, giá và trạng thái | [Trang chủ tòa nhà](01-trang-chu/README.md) | Cao | 6A | Bỏ |
| [US-CHU-04](01-trang-chu/US-CHU-04-loc-nhanh-phong.md) | Lọc nhanh phòng | [Trang chủ tòa nhà](01-trang-chu/README.md) | Trung bình | 6A | Bỏ |
| [US-CHU-05](01-trang-chu/US-CHU-05-vi-sao-chon-va-tien-ich-dang-hoan-thien.md) | Khối "Vì sao chọn Nhà 28" và tiện ích đang hoàn thiện | [Trang chủ tòa nhà](01-trang-chu/README.md) | Trung bình | 6D | Đã duyệt |
| [US-CHU-06](01-trang-chu/US-CHU-06-cau-hoi-thuong-gap.md) | Câu hỏi thường gặp | [Trang chủ tòa nhà](01-trang-chu/README.md) | Trung bình | 6D | Đã duyệt |
| [US-PHONG-01](02-trang-phong/US-PHONG-01-tom-tat-phong.md) | Tóm tắt phòng có cấu trúc | [Trang phòng](02-trang-phong/README.md) | Cao | 6A | Đã duyệt |
| [US-PHONG-02](02-trang-phong/US-PHONG-02-diem-noi-bat-va-mo-ta.md) | Điểm nổi bật và mô tả rút gọn | [Trang phòng](02-trang-phong/README.md) | Cao | 6A | Đã duyệt |
| [US-PHONG-03](02-trang-phong/US-PHONG-03-tien-ich.md) | Tiện ích có icon, trạng thái và "Hiện tất cả" | [Trang phòng](02-trang-phong/README.md) | Cao | 6A | Đã duyệt |
| [US-PHONG-04](02-trang-phong/US-PHONG-04-chi-phi-va-uoc-tinh.md) | Chi phí hằng tháng và ước tính tháng đầu | [Trang phòng](02-trang-phong/README.md) | Cao | 6A | Đã duyệt |
| [US-PHONG-05](02-trang-phong/US-PHONG-05-thanh-duoi-va-uu-dai.md) | Thanh dưới hiện giá ưu đãi và giờ xem gần nhất | [Trang phòng](02-trang-phong/README.md) | Cao | 6A | Đã duyệt |
| [US-PHONG-06](02-trang-phong/US-PHONG-06-the-dat-lich-dinh.md) | Thẻ đặt lịch dính bên phải (máy tính) | [Trang phòng](02-trang-phong/README.md) | Trung bình | 6C | Đã duyệt |
| [US-PHONG-07](02-trang-phong/US-PHONG-07-vi-tri-xung-quanh.md) | Vị trí, địa điểm xung quanh và thời gian đi làm | [Trang phòng](02-trang-phong/README.md) | Trung bình | 6D | Đã duyệt |
| [US-PHONG-08](02-trang-phong/US-PHONG-08-phong-khong-dat-duoc.md) | Phòng không đặt được và "Báo tôi khi có phòng" | [Trang phòng](02-trang-phong/README.md) | Cao | 6A | Đã duyệt |
| [US-PHONG-09](02-trang-phong/US-PHONG-09-phong-khac-va-bao-sai.md) | Phòng khác ở Nhà 28 | [Trang phòng](02-trang-phong/README.md) | Thấp | 6F | Đã duyệt |
| [US-ANH-01](03-anh-phong/US-ANH-01-nhan-khu-vuc-anh.md) | Gắn nhãn khu vực và mô tả cho ảnh | [Ảnh phòng](03-anh-phong/README.md) | Trung bình | 6C | Hoãn |
| [US-ANH-02](03-anh-phong/US-ANH-02-luoi-anh-5-o.md) | Lưới ảnh 5 ô trên máy tính | [Ảnh phòng](03-anh-phong/README.md) | Trung bình | 6C | Đã duyệt |
| [US-ANH-03](03-anh-phong/US-ANH-03-trang-tat-ca-anh.md) | Trang tất cả ảnh theo khu vực | [Ảnh phòng](03-anh-phong/README.md) | Trung bình | 6C | Hoãn |
| [US-ANH-04](03-anh-phong/US-ANH-04-xem-anh-toan-man-hinh.md) | Xem ảnh toàn màn hình | [Ảnh phòng](03-anh-phong/README.md) | Trung bình | 6C | Đã duyệt |
| [US-DATLICH-01](04-chon-gio-dat-lich/US-DATLICH-01-chon-gio-tren-trang-phong.md) | Xem và chọn giờ trước, đăng nhập khi giữ giờ | [Chọn giờ và đặt lịch xem](04-chon-gio-dat-lich/README.md) | Cao | 6A | Đang làm |
| [US-DATLICH-02](04-chon-gio-dat-lich/US-DATLICH-02-trang-chon-gio.md) | Trang chọn giờ chia buổi | [Chọn giờ và đặt lịch xem](04-chon-gio-dat-lich/README.md) | Trung bình | 6A | Xong |
| [US-DATLICH-03](04-chon-gio-dat-lich/US-DATLICH-03-dang-nhap-giu-ngu-canh.md) | Đăng nhập giữ ngữ cảnh, chạy được trong app mạng xã hội | [Chọn giờ và đặt lịch xem](04-chon-gio-dat-lich/README.md) | Cao | 6A | Đã duyệt |
| [US-DATLICH-04](04-chon-gio-dat-lich/US-DATLICH-04-man-xac-nhan.md) | Màn xác nhận có dự định ở và chính sách huỷ | [Chọn giờ và đặt lịch xem](04-chon-gio-dat-lich/README.md) | Cao | 6A | Đã duyệt |
| [US-DATLICH-05](04-chon-gio-dat-lich/US-DATLICH-05-man-thanh-cong.md) | Màn thành công "Điều gì xảy ra tiếp theo" | [Chọn giờ và đặt lịch xem](04-chon-gio-dat-lich/README.md) | Cao | 6A | Xong |
| [US-DATLICH-06](04-chon-gio-dat-lich/US-DATLICH-06-thong-bao-loi-giu-cho.md) | Thông báo lỗi giữ chỗ dễ hiểu | [Chọn giờ và đặt lịch xem](04-chon-gio-dat-lich/README.md) | Trung bình | 6A | Đã duyệt |
| [US-DANHGIA-01](05-danh-gia/US-DANHGIA-01-viet-danh-gia-buoi-xem.md) | Mời và viết đánh giá buổi xem | [Đánh giá](05-danh-gia/README.md) | Trung bình | 6E | Hoãn |
| [US-DANHGIA-02](05-danh-gia/US-DANHGIA-02-danh-gia-nguoi-o-that.md) | Đánh giá của người đang thuê | [Đánh giá](05-danh-gia/README.md) | Thấp | 6E | Hoãn |
| [US-DANHGIA-03](05-danh-gia/US-DANHGIA-03-hien-thi-danh-gia.md) | Hiển thị đánh giá | [Đánh giá](05-danh-gia/README.md) | Trung bình | 6E | Hoãn |
| [US-DANHGIA-04](05-danh-gia/US-DANHGIA-04-tra-loi-va-kiem-duyet.md) | Chủ nhà trả lời và kiểm duyệt đánh giá | [Đánh giá](05-danh-gia/README.md) | Trung bình | 6E | Hoãn |
| [US-CHUNHA-01](06-chu-nha-noi-quy/US-CHUNHA-01-the-chu-nha.md) | Thẻ chủ nhà trên trang phòng | [Chủ nhà, nội quy và an toàn](06-chu-nha-noi-quy/README.md) | Trung bình | 6D | Bỏ |
| [US-CHUNHA-02](06-chu-nha-noi-quy/US-CHUNHA-02-trang-chu-nha.md) | Trang hồ sơ chủ nhà | [Chủ nhà, nội quy và an toàn](06-chu-nha-noi-quy/README.md) | Thấp | 6F | Bỏ |
| [US-CHUNHA-03](06-chu-nha-noi-quy/US-CHUNHA-03-noi-quy-chinh-sach-an-toan.md) | Nội quy, chính sách huỷ lịch và an toàn | [Chủ nhà, nội quy và an toàn](06-chu-nha-noi-quy/README.md) | Cao | 6D | Đã duyệt |
| [US-KHACH-01](07-tai-khoan-khach/US-KHACH-01-lich-hen-cua-toi.md) | Lịch hẹn của tôi: Sắp tới / Đã qua | [Tài khoản khách: lịch hẹn, yêu thích, chia sẻ](07-tai-khoan-khach/README.md) | Trung bình | 6D | Đã duyệt |
| [US-KHACH-02](07-tai-khoan-khach/US-KHACH-02-yeu-thich.md) | Lưu phòng yêu thích không cần đăng nhập | [Tài khoản khách: lịch hẹn, yêu thích, chia sẻ](07-tai-khoan-khach/README.md) | Thấp | 6F | Bỏ |
| [US-KHACH-03](07-tai-khoan-khach/US-KHACH-03-chia-se-phong.md) | Chia sẻ phòng cho người ở cùng | [Tài khoản khách: lịch hẹn, yêu thích, chia sẻ](07-tai-khoan-khach/README.md) | Thấp | 6F | Đã duyệt |
| [US-KHACH-04](07-tai-khoan-khach/US-KHACH-04-so-sanh-phong.md) | So sánh hai phòng | [Tài khoản khách: lịch hẹn, yêu thích, chia sẻ](07-tai-khoan-khach/README.md) | Thấp | 6F | Bỏ |
| [US-HOMNAY-01](08-quan-ly-hom-nay/US-HOMNAY-01-man-hom-nay.md) | Màn Việc cần làm là màn mặc định | [Quản lý: Việc cần làm](08-quan-ly-hom-nay/README.md) | Cao | 6B | Đã duyệt |
| [US-HOMNAY-02](08-quan-ly-hom-nay/US-HOMNAY-02-can-lam-ngay.md) | "Cần làm ngay" và huy hiệu số | [Quản lý: Việc cần làm](08-quan-ly-hom-nay/README.md) | Cao | 6B | Đã duyệt |
| [US-HOMNAY-03](08-quan-ly-hom-nay/US-HOMNAY-03-canh-bao-het-lich-ranh.md) | Cảnh báo phòng sắp hết lịch rảnh | [Quản lý: Việc cần làm](08-quan-ly-hom-nay/README.md) | Cao | 6B | Đã duyệt |
| [US-HOMNAY-04](08-quan-ly-hom-nay/US-HOMNAY-04-khach-can-theo-doi.md) | Khách cần theo dõi | [Quản lý: Việc cần làm](08-quan-ly-hom-nay/README.md) | Trung bình | 6B | Đã duyệt |
| [US-LICH-01](09-quan-ly-lich/US-LICH-01-lich-theo-phong.md) | Lịch theo phòng: "mở tới ngày nào" | [Quản lý: Lịch](09-quan-ly-lich/README.md) | Cao | 6B | Hoãn |
| [US-LICH-02](09-quan-ly-lich/US-LICH-02-sua-gio-ranh-tu-o-lich.md) | Sửa giờ rảnh ngay từ ô lịch | [Quản lý: Lịch](09-quan-ly-lich/README.md) | Trung bình | 6B | Đã duyệt |
| [US-QLPHONG-01](10-quan-ly-phong/US-QLPHONG-01-diem-hoan-thien-tin-dang.md) | Điểm hoàn thiện tin đăng | [Quản lý: Phòng](10-quan-ly-phong/README.md) | Trung bình | 6C | Hoãn |
| [US-QLPHONG-02](10-quan-ly-phong/US-QLPHONG-02-form-phong-mo-rong.md) | Form phòng: tầng, loại bếp, ngày trống | [Quản lý: Phòng](10-quan-ly-phong/README.md) | Cao | 6A | Đã duyệt |
| [US-QLPHONG-03](10-quan-ly-phong/US-QLPHONG-03-so-lieu-tung-phong.md) | Số liệu từng phòng | [Quản lý: Phòng](10-quan-ly-phong/README.md) | Thấp | 6F | Bỏ |
| [US-QLKHACH-01](11-quan-ly-khach/US-QLKHACH-01-nguon-khach-va-ket-qua.md) | Nguồn khách và chi phí trên mỗi lịch xem | [Quản lý: Khách](11-quan-ly-khach/README.md) | Trung bình | 6D | Đã duyệt |
| [US-CHUNG-01](12-chung/US-CHUNG-01-seo-du-lieu-cau-truc.md) | SEO và dữ liệu có cấu trúc | [Yêu cầu chung toàn site](12-chung/README.md) | Trung bình | 6F | Đã duyệt |
| [US-CHUNG-02](12-chung/US-CHUNG-02-anh-chia-se-co-gia.md) | Ảnh xem trước khi chia sẻ có giá và trạng thái | [Yêu cầu chung toàn site](12-chung/README.md) | Thấp | 6F | Đã duyệt |
| [US-CHUNG-03](12-chung/US-CHUNG-03-do-luong-phieu.md) | Đo lường phễu đặt lịch | [Yêu cầu chung toàn site](12-chung/README.md) | Cao | 6A | Đã duyệt |
| [US-CHUNG-04](12-chung/US-CHUNG-04-hieu-nang.md) | Hiệu năng trang khách | [Yêu cầu chung toàn site](12-chung/README.md) | Cao | 6A | Đã duyệt |
| [US-CHUNG-05](12-chung/US-CHUNG-05-tro-nang.md) | Trợ năng toàn site (WCAG 2.2 AA) | [Yêu cầu chung toàn site](12-chung/README.md) | Cao | mọi đợt | Đã duyệt |
| [US-CHUNG-06](12-chung/US-CHUNG-06-ap-dung-design-system.md) | Áp dụng design system 2.0 toàn site | [Yêu cầu chung toàn site](12-chung/README.md) | Trung bình | 6A (bước 1), mọi đợt (bước 2, 3) | Đã duyệt |

## Thiết kế theo trang

Mọi story dùng [design system 2.0](../design-system/README.md). Cột cuối là nút nền vàng duy nhất của màn.

| Trang | Thành phần chính | Nút chính |
|---|---|---|
| 01 Trang chủ | `Chip`, `RoomCard`, `Pill`, `Feature` | Xem phòng trống |
| 02 Trang phòng | `Feature`, `AmenityItem`, `CostTable`, `BottomBar`, `BookingCard` | Chọn giờ xem |
| 03 Ảnh phòng | `Lightbox`, `IconButton` | Không có |
| 04 Chọn giờ, đặt lịch | `DateStrip`, `SlotGrid`, `Alert`, ô nhập | Tiếp tục, rồi Xác nhận lịch xem |
| 05 Đánh giá | `RatingSummary`, `ReviewCard` | Gửi đánh giá |
| 06 Chủ nhà, nội quy | `HostCard`, `Sheet` | Không có |
| 07 Tài khoản khách | `RoomCard`, `EmptyState` | Không có |
| 08 Việc cần làm | `TimelineItem`, `Pill`, `Alert` | Gọi khách kế tiếp |
| 09 Lịch | `RoomAvailabilityRow`, `Sheet` | Mở thêm giờ |
| 10 Phòng | Ô nhập, `Pill` | Lưu |
| 11 Khách | `Chip`, `Pill` | Không có |

**Một story chỉ chuyển sang `Xong` khi phần giao diện đạt đủ:**

- [ ] Chỉ dùng token, `kiem-tra.py` ra `Đạt`
- [ ] Nhiều nhất một nút nền vàng trên mỗi màn
- [ ] Có đủ trạng thái: focus, đang tải, trống, lỗi, vô hiệu
- [ ] Đã xem ở 360px và 1280px, sáng và tối
- [ ] Dùng được hết bằng bàn phím, axe không có lỗi serious/critical

## Lộ trình theo đợt

| Đợt | Nội dung | Lý do |
|---|---|---|
| **6A** (cao) | Đo lường phễu (làm trước); xem và chọn giờ trước khi đăng nhập, đăng nhập Telegram trong app; trang phòng: tóm tắt, tiện ích, chi phí, ưu đãi, phòng không đặt được; màn xác nhận; trang chủ: tóm tắt, ưu đãi; form phòng (tầng, loại bếp, ngày trống) | Tác động thẳng tới tỉ lệ đặt lịch trong đợt ưu đãi tới 15/1/2027 |
| **6B** (cao) | Quản lý: Việc cần làm, cần làm ngay, cảnh báo hết lịch rảnh, sửa giờ rảnh từ ô lịch | Không để mất khách vì phòng hết giờ xem |
| **6C** | Lưới 5 ô (ít ảnh), xem toàn màn hình, thẻ đặt lịch dính | Tăng tin tưởng |
| **6D** | Chủ nhà, nội quy, vị trí và thời gian đi làm, FAQ, lịch hẹn của tôi, nguồn khách | Tăng tin tưởng, giảm câu hỏi lặp |
| **6E** | Đánh giá (hoãn tới khi có ≥ 10 buổi xem thật) | Cần có khách đến xem trước mới có dữ liệu |
| **6F** | Chia sẻ có nguồn, phòng khác, SEO, ảnh chia sẻ có giá | Yêu thích ẩn danh, so sánh, hồ sơ chủ nhà, số liệu phòng đã bỏ |

## Dữ liệu cần thêm (Supabase)

| Bảng | Thay đổi | Story |
|---|---|---|
| `rooms` | `floor`, `kitchen_type ('tach_rieng','trong_phong')`, `available_from` | US-PHONG-01, US-QLPHONG-02 |
| `ad_spend` (mới) | `source`, `from_date`, `to_date`, `amount_vnd` (tiền quảng cáo theo kênh) | US-QLKHACH-01 |
| `room_photos` | `caption` (≤ 120) làm `alt`, khi làm lại US-ANH-01 | US-ANH-01 (hoãn) |
| `building` | `house_rules jsonb`, `neighborhood`, `commute jsonb`, `faq jsonb`; `nearby` thêm `type`, `minutes`, `mode` | US-CHU-06, US-PHONG-07, US-CHUNHA-03 |
| `reviews` (mới) | `booking_id unique`, `room_id`, `customer_id`, `kind ('viewing','stay')`, `rating 1–5`, `scores jsonb`, `body`, `host_reply`, `status ('pending','published','hidden')`, `hidden_reason`, `created_at`, `edited_at` | US-DANHGIA-01…04 (hoãn) |
| `customers` | `is_tenant`, `tenant_since` | US-DANHGIA-02 (hoãn) |

Không làm (rà soát 21/12/2026): bảng `promotions` (ưu đãi là hằng số `PROMO` trong `lib/house.ts`), bảng `room_amenities` (tiện ích là hằng số), `rooms.max_adults`, `max_children` (hằng số `OCCUPANCY`), `rooms.headline`, `rooms.highlights` (điểm nổi bật sinh từ tiện ích), cột số người trên `bookings` (ghi trong ghi chú), bảng `hosts` (chờ US-CHUNHA-01).

**Ghi đặt cọc nằm ngoài website:** sẽ làm trong phần mềm chủ nhà – người thuê; nên dùng chung mã khách với website để sau này nối khoản cọc về nguồn khách. Trong lúc chờ, "Phòng đã cọc" đếm bằng lần phòng chuyển sang Đang giữ hoặc Đã thuê.

Mọi bảng mới bật RLS, không policy (truy cập qua máy chủ bằng service role như hiện tại). Thêm migration đánh số tiếp theo, cập nhật `nang-cap.sql` và `setup-all.sql`.

## Thông tin gốc (chỉ dùng những điều này)

| | Tách bếp | Bếp trong phòng |
|---|---|---|
| Phòng | 101, 201, 301 (301 có máy giặt riêng) | 203 |
| Giá | 101, 201: 7,5 tr (tháng đầu 5,5 tr); 301: 8 tr (tháng đầu 6 tr) | 6,5 tr (tháng đầu 4,5 tr) |

25 m², ban công, bếp từ, bồn rửa, tủ lạnh, máy lạnh. Tòa nhà: camera 24/7, PCCC, khu giặt chung, sân thượng, chỗ để xe. Thang máy và bãi xe vân tay **đang hoàn thiện, dự kiến giữa tháng 2/2027**. Điện 3.500 đ/số · nước 100k/người · dịch vụ 100k/phòng · cọc 1 tháng · hợp đồng thường 1 năm. Tối đa 2 người lớn + 1 trẻ em, không nuôi thú cưng. Ưu đãi giảm 2 triệu tiền phòng tháng đầu cho khách cọc trước 15/1/2027.

## Câu hỏi còn mở (chủ nhà trả lời)

1. ~~Thời gian thực tế tới Kingfood, Vincom+ Quận 2, BV Lê Văn Thịnh, Thủ Thiêm, Quận 1, Cát Lái?~~ Đã có (22/12): chủ nhà đã nhập ở mục Xung quanh của Tòa nhà. (US-PHONG-07)
2. Có cho hút thuốc ở ban công không? Quy định khách đến chơi, ngủ lại? (US-CHUNHA-03)
3. Có chỗ đậu ô tô không? Có wifi chung không, giá bao nhiêu? (US-PHONG-03, US-CHU-06)
4. ~~Tên và ảnh nào dùng cho phần Chủ nhà?~~ Đã chốt 22/12: bỏ thẻ chủ nhà. (US-CHUNHA-01)
5. Có mời người thuê hiện tại viết đánh giá "ở thật" không? (US-DANHGIA-02, đang hoãn)
6. Ưu đãi sau 15/1/2027 có gia hạn không? (US-CHU-02)
7. "Cọc trước 15/1/2027" có gồm ngày 15/1 không? Code đang tính cả ngày 15/1 (tới 23:59); cần chốt để bài đăng ghi khớp. (US-CHU-02)

Đã có đáp án, xoá khỏi danh sách: phòng đang giữ có cho đặt xem dự phòng không (BR-29: ẩn giờ trong thời gian giữ); khách từng vắng mặt chủ nhà xác nhận trong bao lâu (BR-26: trong 2 giờ làm việc, quá hạn tự huỷ).

Chờ chủ nhà trả lời thêm (nhóm D rà soát 21/12/2026): nhắc liên hệ lại khách cân nhắc sau 3 hay 7 ngày (US-HOMNAY-04); bật Vercel Speed Insights, Lighthouse có chặn deploy không (US-CHUNG-04).
