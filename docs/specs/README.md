# Nhà 28 · Spec website (user story)

> Cập nhật 17/12/2026. Website `quanly-nha28.vercel.app` (Next.js 14 + Supabase, Vercel).
> Lấy chuẩn trải nghiệm của Airbnb làm mẫu (thứ tự thông tin, ảnh, đặt lịch, đánh giá, trợ năng) nhưng **không dùng thương hiệu Airbnb**: không logo, tên, màu, font, câu chữ của họ.
> Mô hình của Nhà 28: khách **đặt lịch đi xem phòng**, không đặt thuê trực tuyến.

## Mục tiêu kinh doanh

**Mục tiêu chính:** lấp đủ **4 phòng trống** (101, 201, 301 tách bếp; 203 bếp trong phòng) bằng khách **đặt cọc trước 15/1/2027** (hạn ưu đãi), rồi giữ tỉ lệ lấp phòng cao với chi phí tìm khách thấp.

Mọi story phải chỉ ra nó đẩy chỉ số nào trong cây dưới đây. Story không đẩy chỉ số nào thì không làm.

| Chỉ số | Định nghĩa | Mục tiêu | Story chính |
|---|---|---|---|
| **Phòng đã cọc** | Số phòng có khách đặt cọc | 4/4 trước 15/1/2027 | tất cả |
| Tỉ lệ đã xem → cọc | Khách đã xem phòng / khách đặt cọc | ≥ 40% | US-PHONG-04, US-CHUNHA-01, US-HOMNAY-04 |
| Tỉ lệ vắng mặt | Lịch xem khách không đến / lịch đã chốt | ≤ 15% | US-DATLICH-04, US-DATLICH-05, US-KHACH-01 |
| Tỉ lệ trang phòng → đặt lịch | Lượt xem trang phòng có đặt lịch thành công | tăng 25% so với nền | US-PHONG-01…05, US-DATLICH-01…03 |
| Lượt xem trang phòng | Từ mọi kênh | đủ để ra ≥ 10 lịch xem/tuần | US-CHU-01…04, US-CHUNG-01, US-CHUNG-02 |
| Chi phí trên mỗi lịch xem | Tiền quảng cáo / lịch xem, theo kênh | giảm dần; dồn ngân sách vào kênh tốt nhất từ 4/1/2027 | US-QLKHACH-01, US-CHUNG-03 |
| Thời gian vận hành | Thời gian quản lý trả lời tin, mở lịch, gọi nhắc | trả lời ≤ 15 phút; 0 lịch quên gọi | US-HOMNAY-01…03, US-LICH-01, US-LICH-02 |

Số "nền" của từng story là số đo trong 7 ngày trước khi phát hành. Vì vậy **US-CHUNG-03 (đo lường phễu) phải làm trước tiên** trong đợt 6A, nếu không sẽ không biết story nào có tác dụng.

## Cách tổ chức

- Mỗi **trang web** là một thư mục; `README.md` trong thư mục liệt kê các user story của trang đó.
- Mỗi **user story** là một file `US-<TRANG>-<số>-ten.md`, gồm: Trạng thái · Mục tiêu kinh doanh (vấn đề kinh doanh + kết quả đo được) · User story · Mô tả vấn đề sản phẩm · Hành vi · Tiêu chí chấp nhận (Given/When/Then) · Performance (số đo được, kèm cách đo) · Dữ liệu (nếu cần) · Truy vết test.
- **Mã story** `US-PHONG-03`: tên trang + số thứ tự. **Mã AC** `AC-PHONG-03.2`: AC thứ 2 của story đó. Đặt mã AC ở đầu tên test trong code để dò AC nào đã có test.
- **Trạng thái story:** `Nháp` → `Đã duyệt` → `Đang làm` → `Xong`. Hiện tất cả đang `Nháp`.
- **Bảng truy vết:** [truy-vet-ac.md](truy-vet-ac.md) liệt kê mọi AC và test tương ứng.
- **Mã trang:** CHU (trang chủ) · PHONG (trang phòng) · ANH (ảnh) · DATLICH (chọn giờ, đặt lịch) · DANHGIA · CHUNHA (chủ nhà, nội quy) · KHACH (tài khoản khách) · HOMNAY · LICH · QLPHONG · QLKHACH · CHUNG.
- **Cách đo Performance:** Vercel Speed Insights (p75 người dùng thật), Lighthouse CI (chạy mỗi lần deploy), Playwright (thời gian thao tác), dung lượng `next build`, log máy chủ và Supabase.
- Quy tắc nghiệp vụ đang chạy (BR-xx, QL-xx) giữ nguyên; story nào đụng tới sẽ ghi mã.
- Thiết kế (chữ, icon, màu, thành phần, trợ năng, responsive) ở thư mục [design-system](../design-system/README.md).
- Bản spec gộp trước đó lưu tại [_luu-tru/spec-tong-hop-17-12-2026.md](_luu-tru/spec-tong-hop-17-12-2026.md) để tham khảo.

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
| 08 | [Quản lý: Hôm nay](08-quan-ly-hom-nay/README.md) | `/quan-ly (tab đầu)` | Quản lý | 4 |
| 09 | [Quản lý: Lịch](09-quan-ly-lich/README.md) | `/quan-ly/lich` | Quản lý | 2 |
| 10 | [Quản lý: Phòng](10-quan-ly-phong/README.md) | `/quan-ly/phong` | Quản lý | 3 |
| 11 | [Quản lý: Khách](11-quan-ly-khach/README.md) | `/quan-ly/khach` | Quản lý | 1 |
| 12 | [Yêu cầu chung toàn site](12-chung/README.md) | `mọi trang` | Khách + Quản lý | 6 |

Tổng: **52 user story**.

## Tất cả user story

| Mã | Tên | Trang | Ưu tiên | Đợt | Trạng thái |
|---|---|---|---|---|---|
| [US-CHU-01](01-trang-chu/US-CHU-01-thanh-tom-tat-toa-nha.md) | Thanh tóm tắt nhanh dưới ảnh bìa | [Trang chủ tòa nhà](01-trang-chu/README.md) | Cao | 6A | Nháp |
| [US-CHU-02](01-trang-chu/US-CHU-02-dai-uu-dai.md) | Dải ưu đãi có hạn | [Trang chủ tòa nhà](01-trang-chu/README.md) | Cao | 6A | Nháp |
| [US-CHU-03](01-trang-chu/US-CHU-03-the-phong.md) | Thẻ phòng có ảnh trượt, giá và trạng thái | [Trang chủ tòa nhà](01-trang-chu/README.md) | Cao | 6A | Nháp |
| [US-CHU-04](01-trang-chu/US-CHU-04-loc-nhanh-phong.md) | Lọc nhanh phòng | [Trang chủ tòa nhà](01-trang-chu/README.md) | Trung bình | 6A | Nháp |
| [US-CHU-05](01-trang-chu/US-CHU-05-vi-sao-chon-va-tien-ich-dang-hoan-thien.md) | Khối "Vì sao chọn Nhà 28" và tiện ích đang hoàn thiện | [Trang chủ tòa nhà](01-trang-chu/README.md) | Trung bình | 6D | Nháp |
| [US-CHU-06](01-trang-chu/US-CHU-06-cau-hoi-thuong-gap.md) | Câu hỏi thường gặp | [Trang chủ tòa nhà](01-trang-chu/README.md) | Trung bình | 6D | Nháp |
| [US-PHONG-01](02-trang-phong/US-PHONG-01-tom-tat-phong.md) | Tóm tắt phòng có cấu trúc | [Trang phòng](02-trang-phong/README.md) | Cao | 6A | Nháp |
| [US-PHONG-02](02-trang-phong/US-PHONG-02-diem-noi-bat-va-mo-ta.md) | Điểm nổi bật và mô tả rút gọn | [Trang phòng](02-trang-phong/README.md) | Cao | 6A | Nháp |
| [US-PHONG-03](02-trang-phong/US-PHONG-03-tien-ich.md) | Tiện ích có icon, trạng thái và "Hiện tất cả" | [Trang phòng](02-trang-phong/README.md) | Cao | 6A | Nháp |
| [US-PHONG-04](02-trang-phong/US-PHONG-04-chi-phi-va-uoc-tinh.md) | Chi phí hằng tháng và ước tính tháng đầu | [Trang phòng](02-trang-phong/README.md) | Cao | 6A | Nháp |
| [US-PHONG-05](02-trang-phong/US-PHONG-05-thanh-duoi-va-uu-dai.md) | Thanh dưới hiện giá ưu đãi và giờ xem gần nhất | [Trang phòng](02-trang-phong/README.md) | Cao | 6A | Nháp |
| [US-PHONG-06](02-trang-phong/US-PHONG-06-the-dat-lich-dinh.md) | Thẻ đặt lịch dính bên phải (máy tính) | [Trang phòng](02-trang-phong/README.md) | Trung bình | 6C | Nháp |
| [US-PHONG-07](02-trang-phong/US-PHONG-07-vi-tri-xung-quanh.md) | Vị trí, địa điểm xung quanh và thời gian đi làm | [Trang phòng](02-trang-phong/README.md) | Trung bình | 6D | Nháp |
| [US-PHONG-08](02-trang-phong/US-PHONG-08-phong-khong-dat-duoc.md) | Phòng không đặt được và "Báo tôi khi có phòng" | [Trang phòng](02-trang-phong/README.md) | Cao | 6A | Nháp |
| [US-PHONG-09](02-trang-phong/US-PHONG-09-phong-khac-va-bao-sai.md) | Phòng khác và báo sai thông tin | [Trang phòng](02-trang-phong/README.md) | Thấp | 6F | Nháp |
| [US-ANH-01](03-anh-phong/US-ANH-01-nhan-khu-vuc-anh.md) | Gắn nhãn khu vực và mô tả cho ảnh | [Ảnh phòng](03-anh-phong/README.md) | Trung bình | 6C | Nháp |
| [US-ANH-02](03-anh-phong/US-ANH-02-luoi-anh-5-o.md) | Lưới ảnh 5 ô trên máy tính | [Ảnh phòng](03-anh-phong/README.md) | Trung bình | 6C | Nháp |
| [US-ANH-03](03-anh-phong/US-ANH-03-trang-tat-ca-anh.md) | Trang tất cả ảnh theo khu vực | [Ảnh phòng](03-anh-phong/README.md) | Trung bình | 6C | Nháp |
| [US-ANH-04](03-anh-phong/US-ANH-04-xem-anh-toan-man-hinh.md) | Xem ảnh toàn màn hình | [Ảnh phòng](03-anh-phong/README.md) | Trung bình | 6C | Nháp |
| [US-DATLICH-01](04-chon-gio-dat-lich/US-DATLICH-01-chon-gio-tren-trang-phong.md) | Chọn giờ ngay trên trang phòng | [Chọn giờ và đặt lịch xem](04-chon-gio-dat-lich/README.md) | Cao | 6A | Nháp |
| [US-DATLICH-02](04-chon-gio-dat-lich/US-DATLICH-02-trang-chon-gio.md) | Trang chọn giờ chia buổi | [Chọn giờ và đặt lịch xem](04-chon-gio-dat-lich/README.md) | Trung bình | 6A | Nháp |
| [US-DATLICH-03](04-chon-gio-dat-lich/US-DATLICH-03-dang-nhap-giu-ngu-canh.md) | Đăng nhập giữ ngữ cảnh, chạy được trong app mạng xã hội | [Chọn giờ và đặt lịch xem](04-chon-gio-dat-lich/README.md) | Cao | 6A | Nháp |
| [US-DATLICH-04](04-chon-gio-dat-lich/US-DATLICH-04-man-xac-nhan.md) | Màn xác nhận có dự định ở và chính sách huỷ | [Chọn giờ và đặt lịch xem](04-chon-gio-dat-lich/README.md) | Cao | 6A | Nháp |
| [US-DATLICH-05](04-chon-gio-dat-lich/US-DATLICH-05-man-thanh-cong.md) | Màn thành công "Điều gì xảy ra tiếp theo" | [Chọn giờ và đặt lịch xem](04-chon-gio-dat-lich/README.md) | Cao | 6A | Nháp |
| [US-DATLICH-06](04-chon-gio-dat-lich/US-DATLICH-06-thong-bao-loi-giu-cho.md) | Thông báo lỗi giữ chỗ dễ hiểu | [Chọn giờ và đặt lịch xem](04-chon-gio-dat-lich/README.md) | Trung bình | 6A | Nháp |
| [US-DANHGIA-01](05-danh-gia/US-DANHGIA-01-viet-danh-gia-buoi-xem.md) | Mời và viết đánh giá buổi xem | [Đánh giá](05-danh-gia/README.md) | Trung bình | 6E | Nháp |
| [US-DANHGIA-02](05-danh-gia/US-DANHGIA-02-danh-gia-nguoi-o-that.md) | Đánh giá của người đang thuê | [Đánh giá](05-danh-gia/README.md) | Thấp | 6E | Nháp |
| [US-DANHGIA-03](05-danh-gia/US-DANHGIA-03-hien-thi-danh-gia.md) | Hiển thị đánh giá | [Đánh giá](05-danh-gia/README.md) | Trung bình | 6E | Nháp |
| [US-DANHGIA-04](05-danh-gia/US-DANHGIA-04-tra-loi-va-kiem-duyet.md) | Chủ nhà trả lời và kiểm duyệt đánh giá | [Đánh giá](05-danh-gia/README.md) | Trung bình | 6E | Nháp |
| [US-CHUNHA-01](06-chu-nha-noi-quy/US-CHUNHA-01-the-chu-nha.md) | Thẻ chủ nhà trên trang phòng | [Chủ nhà, nội quy và an toàn](06-chu-nha-noi-quy/README.md) | Trung bình | 6D | Nháp |
| [US-CHUNHA-02](06-chu-nha-noi-quy/US-CHUNHA-02-trang-chu-nha.md) | Trang hồ sơ chủ nhà | [Chủ nhà, nội quy và an toàn](06-chu-nha-noi-quy/README.md) | Thấp | 6F | Nháp |
| [US-CHUNHA-03](06-chu-nha-noi-quy/US-CHUNHA-03-noi-quy-chinh-sach-an-toan.md) | Nội quy, chính sách huỷ lịch và an toàn | [Chủ nhà, nội quy và an toàn](06-chu-nha-noi-quy/README.md) | Cao | 6D | Nháp |
| [US-KHACH-01](07-tai-khoan-khach/US-KHACH-01-lich-hen-cua-toi.md) | Lịch hẹn của tôi: Sắp tới / Đã qua | [Tài khoản khách: lịch hẹn, yêu thích, chia sẻ](07-tai-khoan-khach/README.md) | Trung bình | 6D | Nháp |
| [US-KHACH-02](07-tai-khoan-khach/US-KHACH-02-yeu-thich.md) | Lưu phòng yêu thích không cần đăng nhập | [Tài khoản khách: lịch hẹn, yêu thích, chia sẻ](07-tai-khoan-khach/README.md) | Thấp | 6F | Nháp |
| [US-KHACH-03](07-tai-khoan-khach/US-KHACH-03-chia-se-phong.md) | Chia sẻ phòng cho người ở cùng | [Tài khoản khách: lịch hẹn, yêu thích, chia sẻ](07-tai-khoan-khach/README.md) | Thấp | 6F | Nháp |
| [US-KHACH-04](07-tai-khoan-khach/US-KHACH-04-so-sanh-phong.md) | So sánh hai phòng | [Tài khoản khách: lịch hẹn, yêu thích, chia sẻ](07-tai-khoan-khach/README.md) | Thấp | 6F | Nháp |
| [US-HOMNAY-01](08-quan-ly-hom-nay/US-HOMNAY-01-man-hom-nay.md) | Màn Hôm nay là màn mặc định | [Quản lý: Hôm nay](08-quan-ly-hom-nay/README.md) | Cao | 6B | Nháp |
| [US-HOMNAY-02](08-quan-ly-hom-nay/US-HOMNAY-02-can-lam-ngay.md) | "Cần làm ngay" và huy hiệu số | [Quản lý: Hôm nay](08-quan-ly-hom-nay/README.md) | Cao | 6B | Nháp |
| [US-HOMNAY-03](08-quan-ly-hom-nay/US-HOMNAY-03-canh-bao-het-lich-ranh.md) | Cảnh báo phòng sắp hết lịch rảnh | [Quản lý: Hôm nay](08-quan-ly-hom-nay/README.md) | Cao | 6B | Nháp |
| [US-HOMNAY-04](08-quan-ly-hom-nay/US-HOMNAY-04-khach-can-theo-doi.md) | Khách cần theo dõi | [Quản lý: Hôm nay](08-quan-ly-hom-nay/README.md) | Trung bình | 6B | Nháp |
| [US-LICH-01](09-quan-ly-lich/US-LICH-01-lich-theo-phong.md) | Lịch theo phòng: "mở tới ngày nào" | [Quản lý: Lịch](09-quan-ly-lich/README.md) | Cao | 6B | Nháp |
| [US-LICH-02](09-quan-ly-lich/US-LICH-02-sua-gio-ranh-tu-o-lich.md) | Sửa giờ rảnh ngay từ ô lịch | [Quản lý: Lịch](09-quan-ly-lich/README.md) | Trung bình | 6B | Nháp |
| [US-QLPHONG-01](10-quan-ly-phong/US-QLPHONG-01-diem-hoan-thien-tin-dang.md) | Điểm hoàn thiện tin đăng | [Quản lý: Phòng](10-quan-ly-phong/README.md) | Trung bình | 6C | Nháp |
| [US-QLPHONG-02](10-quan-ly-phong/US-QLPHONG-02-form-phong-mo-rong.md) | Form phòng mở rộng | [Quản lý: Phòng](10-quan-ly-phong/README.md) | Cao | 6A | Nháp |
| [US-QLPHONG-03](10-quan-ly-phong/US-QLPHONG-03-so-lieu-tung-phong.md) | Số liệu từng phòng | [Quản lý: Phòng](10-quan-ly-phong/README.md) | Thấp | 6F | Nháp |
| [US-QLKHACH-01](11-quan-ly-khach/US-QLKHACH-01-nguon-khach-va-ket-qua.md) | Nguồn khách, kết quả xem và đánh giá | [Quản lý: Khách](11-quan-ly-khach/README.md) | Trung bình | 6D | Nháp |
| [US-CHUNG-01](12-chung/US-CHUNG-01-seo-du-lieu-cau-truc.md) | SEO và dữ liệu có cấu trúc | [Yêu cầu chung toàn site](12-chung/README.md) | Trung bình | 6F | Nháp |
| [US-CHUNG-02](12-chung/US-CHUNG-02-anh-chia-se-co-gia.md) | Ảnh xem trước khi chia sẻ có giá và trạng thái | [Yêu cầu chung toàn site](12-chung/README.md) | Thấp | 6F | Nháp |
| [US-CHUNG-03](12-chung/US-CHUNG-03-do-luong-phieu.md) | Đo lường phễu đặt lịch | [Yêu cầu chung toàn site](12-chung/README.md) | Trung bình | 6A | Nháp |
| [US-CHUNG-04](12-chung/US-CHUNG-04-hieu-nang.md) | Hiệu năng trang khách | [Yêu cầu chung toàn site](12-chung/README.md) | Cao | 6A | Nháp |
| [US-CHUNG-05](12-chung/US-CHUNG-05-tro-nang.md) | Trợ năng toàn site (WCAG 2.2 AA) | [Yêu cầu chung toàn site](12-chung/README.md) | Cao | mọi đợt | Nháp |
| [US-CHUNG-06](12-chung/US-CHUNG-06-ap-dung-design-system.md) | Áp dụng design system 2.0 toàn site | [Yêu cầu chung toàn site](12-chung/README.md) | Trung bình | 6A, mọi đợt | Nháp |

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
| 08 Hôm nay | `TimelineItem`, `Pill`, `Alert` | Gọi khách kế tiếp |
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
| **6A** (cao) | Trang phòng: tóm tắt, tiện ích, chi phí, ưu đãi, chọn giờ trên trang, đăng nhập trong app, màn xác nhận/thành công; trang chủ: tóm tắt, ưu đãi, thẻ phòng, lọc; hiệu năng, đo lường | Tác động thẳng tới tỉ lệ đặt lịch trong đợt ưu đãi tới 15/1/2027 |
| **6B** (cao) | Quản lý: Hôm nay, cần làm ngay, cảnh báo hết lịch rảnh, lịch theo phòng | Không để mất khách vì phòng hết giờ xem |
| **6C** | Ảnh theo khu vực, lưới 5 ô, xem toàn màn hình, thẻ đặt lịch dính, điểm hoàn thiện tin đăng | Tăng tin tưởng |
| **6D** | Chủ nhà, nội quy, vị trí và thời gian đi làm, FAQ, lịch hẹn của tôi, nguồn khách | Tăng tin tưởng, giảm câu hỏi lặp |
| **6E** | Đánh giá | Cần có khách đến xem trước mới có dữ liệu |
| **6F** | Yêu thích, chia sẻ, so sánh, hồ sơ chủ nhà, SEO, số liệu phòng | |

## Dữ liệu cần thêm (Supabase)

| Bảng | Thay đổi | Story |
|---|---|---|
| `rooms` | `floor`, `kitchen_type ('tach_rieng','trong_phong')`, `max_adults`, `max_children`, `available_from`, `headline` (≤ 50), `highlights text[]` (≤ 3) | US-PHONG-01, US-PHONG-02, US-QLPHONG-02 |
| `room_amenities` (mới) | `room_id`, `code`, `state ('co','dang_hoan_thien','khong_co')`, `expected_date`, `note` | US-PHONG-03 |
| `room_photos` | `category`, `caption` (≤ 120), `width`, `height` | US-ANH-01 |
| `promotions` (mới) | `room_id` (null = cả tòa), `discount_vnd`, `months`, `deadline`, `active` | US-CHU-02, US-QLPHONG-02 |
| `building` | `house_rules jsonb`, `neighborhood`, `commute jsonb`, `faq jsonb`; `nearby` thêm `type`, `minutes`, `mode` | US-CHU-06, US-PHONG-07, US-CHUNHA-03 |
| `bookings` | `party_size`, `planned_occupants`, `has_children`, `move_in_date` | US-DATLICH-04 |
| `hosts` (mới) hoặc mở rộng `staff` | `display_name`, `photo_path`, `bio`, `since_year`, `public`, `languages` | US-CHUNHA-01 |
| `reviews` (mới) | `booking_id unique`, `room_id`, `customer_id`, `kind ('viewing','stay')`, `rating 1–5`, `scores jsonb`, `body`, `host_reply`, `status ('pending','published','hidden')`, `hidden_reason`, `created_at`, `edited_at` | US-DANHGIA-01, US-DANHGIA-02, US-DANHGIA-03, US-DANHGIA-04 |
| `customers` | `is_tenant`, `tenant_since` | US-DANHGIA-02 |

Mọi bảng mới bật RLS, không policy (truy cập qua máy chủ bằng service role như hiện tại). Thêm migration đánh số tiếp theo, cập nhật `nang-cap.sql` và `setup-all.sql`.

## Thông tin gốc (chỉ dùng những điều này)

| | Tách bếp | Bếp trong phòng |
|---|---|---|
| Phòng | 101, 201, 301 (301 có máy giặt riêng) | 203 |
| Giá | 7,5 tr (3 tháng đầu 7 tr) | 6,5 tr (3 tháng đầu 6 tr) |

25 m², ban công, bếp từ, bồn rửa, tủ lạnh, máy lạnh. Tòa nhà: camera 24/7, PCCC, khu giặt chung, sân thượng, chỗ để xe. Thang máy và bãi xe vân tay **đang hoàn thiện, dự kiến giữa tháng 2/2027**. Điện 3.500 đ/số · nước 100k/người · dịch vụ 100k/phòng · cọc 1 tháng · hợp đồng thường 1 năm. Tối đa 2 người lớn + 1 trẻ em, không nuôi thú cưng. Ưu đãi giảm 500k/tháng trong 3 tháng đầu cho khách cọc trước 15/1/2027.

## Câu hỏi còn mở (chủ nhà trả lời)

1. Thời gian thực tế (đi bộ/xe máy) tới Kingfood, Vincom+ Quận 2, BV Lê Văn Thịnh, Thủ Thiêm, Quận 1, Cát Lái? (US-PHONG-07)
2. Có cho hút thuốc ở ban công không? Quy định khách đến chơi, ngủ lại? (US-CHUNHA-03)
3. Có chỗ đậu ô tô không? Có wifi chung không, giá bao nhiêu? (US-PHONG-03)
4. Tên và ảnh nào dùng cho phần Chủ nhà? Có hiện quản lý dẫn xem không? (US-CHUNHA-01)
5. Phòng đang được giữ: có cho người khác đặt xem dự phòng không? (US-PHONG-08)
6. Khách từng vắng mặt: chủ nhà thường xác nhận trong bao lâu? (US-DATLICH-04)
7. Có mời người thuê hiện tại viết đánh giá "ở thật" không? (US-DANHGIA-02)
8. Ưu đãi sau 15/1/2027 có gia hạn không? (US-CHU-02)
