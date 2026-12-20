# Nhà 28: Spec chi tiết trang web (tham chiếu chuẩn trải nghiệm Airbnb)

> Lập ngày 17/12/2026 · Áp dụng cho website `quanly-nha28.vercel.app` (Next.js 14 + Supabase, Vercel).
> Tài liệu này mô tả **trang web nên trông và hoạt động thế nào** để đạt mức trải nghiệm tương đương các trang đặt chỗ hàng đầu (Airbnb làm chuẩn tham chiếu), đồng thời giữ đúng mô hình của Nhà 28: **khách đặt lịch đi xem phòng**, không đặt thuê trực tuyến.
>
> **Không sao chép thương hiệu Airbnb**: không dùng logo, tên, màu Rausch nguyên bản, font Cereal, hình minh họa hay câu chữ của họ. Chỉ học **cấu trúc, thứ tự thông tin, mẫu tương tác và chuẩn chất lượng**.

---

## Mục lục

1. Mục tiêu và nguyên tắc
2. Hiện trạng và khoảng trống
3. Người dùng và hành trình
4. Sơ đồ trang
5. Hệ thống thiết kế (chữ, icon, màu, khoảng cách, thành phần)
6. Trang chủ tòa nhà `/`
7. Trang phòng `/p/[slug]` (trang trọng tâm)
8. Thư viện ảnh
9. Tiện ích
10. Vị trí và xung quanh
11. Lịch trống và chọn giờ xem
12. Quy trình đặt lịch xem
13. Đánh giá
14. Chủ nhà
15. Nội quy, chi phí, chính sách huỷ, an toàn
16. Yêu thích, chia sẻ, so sánh phòng
17. Tài khoản khách: lịch hẹn, tin nhắn, đăng nhập
18. Phía quản lý: Hôm nay, Lịch, Phòng, Khách
19. Mobile-first và responsive
20. Trợ năng (accessibility)
21. Hiệu năng, SEO, chia sẻ mạng xã hội
22. Đo lường
23. Thay đổi dữ liệu
24. Tiêu chí nghiệm thu
25. Lộ trình ưu tiên
26. Câu hỏi còn mở

---

## 1. Mục tiêu và nguyên tắc

### 1.1. Mục tiêu kinh doanh

| # | Mục tiêu | Chỉ số |
|---|---|---|
| G1 | Khách xem trang phòng xong **tự đặt lịch xem** mà không cần nhắn hỏi | Tỉ lệ `room_viewed → booking_confirmed` |
| G2 | Khách đến xem **đã hiểu đúng** phòng, giá, chi phí, quy định | Tỉ lệ "không thích vì khác mô tả" ≈ 0; tỉ lệ vắng mặt giảm |
| G3 | Khách tin tưởng một chủ nhà mới, tòa nhà mới | Thời gian trên trang, lượt xem ảnh, lượt mở mục Chủ nhà |
| G4 | Quản lý làm việc nhanh trên điện thoại | Thời gian xử lý một lịch, số lịch quên gọi nhắc = 0 |

### 1.2. Nguyên tắc thiết kế (rút ra từ chuẩn Airbnb)

1. **Ảnh trước, chữ sau.** Ảnh là thứ khách quyết định đầu tiên. Ảnh lớn, nhiều, sắc nét, có thứ tự kể chuyện.
2. **Thông tin quan trọng nhất ở trên cùng, theo thứ tự cố định:** tên → tóm tắt (diện tích, sức chứa, loại bếp) → điểm nổi bật → mô tả → tiện ích → vị trí → lịch → đánh giá → chủ nhà → nội quy.
3. **Một hành động chính, luôn trong tầm tay:** thanh dưới cố định trên điện thoại, thẻ đặt lịch dính bên phải trên máy tính.
4. **Minh bạch tuyệt đối về tiền:** giá và mọi khoản phí hiện trước khi bấm đặt, không có chi phí bất ngờ.
5. **Nói thật:** chỉ ghi điều đã có. Ví dụ thang máy đang hoàn thiện thì ghi "đang hoàn thiện, dự kiến giữa tháng 2/2027", không ghi "có thang máy".
6. **Không ép khách đăng nhập để xem.** Chỉ cần đăng nhập ở bước chốt lịch.
7. **Mobile-first**, mọi thao tác chính làm được bằng một ngón cái.
8. **Trợ năng đạt WCAG 2.2 mức AA.**

---

## 2. Hiện trạng và khoảng trống

| Hạng mục | Đã có | Còn thiếu so với chuẩn |
|---|---|---|
| Trang chủ | Ảnh bìa, giới thiệu, bento "Không gian", tiện ích có icon, danh sách phòng có trạng thái, bản đồ, địa điểm xung quanh, Zalo | Giá trên thẻ phòng, ảnh trượt trên thẻ, bộ lọc nhanh (loại bếp, giá), nút yêu thích trên thẻ, khối "Vì sao chọn Nhà 28", khối đánh giá |
| Trang phòng | Ảnh trượt, chia sẻ, yêu thích, tên, diện tích, điểm nổi bật (đặt ngay, 60 phút), mô tả, bản đồ, tiện ích dạng chữ, chi phí, thanh giá dưới | Lưới ảnh 5 ô trên máy tính, trang "Xem tất cả ảnh" theo phòng/khu vực, tiện ích có icon và "Hiện tất cả", sức chứa/quy định, chi phí tháng đầu ước tính, lịch trống ngay trên trang, đánh giá, chủ nhà, nội quy, chính sách huỷ, phòng tương tự, ưu đãi |
| Chọn giờ | Trang riêng `/chon-gio`, khung 4 giờ đến 7 ngày, giữ chỗ 15 phút | Xem trước số giờ trống trên trang phòng, chọn ngày dạng dải lịch, gợi ý giờ gần nhất |
| Đặt lịch | Đăng nhập Telegram/Google/SMS, xác nhận, đếm ngược, trang thành công, file .ics | Tóm tắt rõ "điều gì xảy ra tiếp theo", chỉ đường, nhắc mang giấy tờ, chính sách huỷ ngay tại bước xác nhận |
| Đánh giá | Chưa có | Toàn bộ |
| Chủ nhà | Chưa có | Toàn bộ |
| Quản lý | Việc cần làm, Lịch tháng, Phòng, Khách, Lịch rảnh, Quản trị | Tab **Hôm nay**, Lịch hiện **mỗi phòng mở lịch tới ngày nào**, cảnh báo phòng sắp hết lịch rảnh |
| Thiết kế | Token màu, font Be Vietnam, icon riêng, màu nhấn hồng | Thang chữ chuẩn hoá, bộ icon đầy đủ cho tiện ích, trạng thái focus, skeleton đồng bộ |

---

## 3. Người dùng và hành trình

### 3.1. Nhóm khách (theo ghi chú kênh)

| Nhóm | Quan tâm | Trang phải trả lời ngay |
|---|---|---|
| A. Gia đình nhỏ | An toàn, bếp, chỗ phơi, yên tĩnh, ở lâu | Camera, PCCC, tách bếp, ban công, sức chứa 2 người lớn + 1 trẻ em |
| B. Người đi làm | Đường đi làm, riêng tư, giá | Thời gian đi Thủ Thiêm, Q1, Cát Lái, BV Lê Văn Thịnh; giờ giấc tự do; tổng chi phí tháng |
| C. Cặp đôi trẻ | Ánh sáng, ban công, "nhà của mình" | Ảnh nắng, ban công, góc bếp |

### 3.2. Hành trình chính (khách)

```
Thấy bài trên Threads / Facebook / Chợ Tốt
  → Trang chủ hoặc thẳng trang phòng (link có utm)
  → Xem ảnh, giá, chi phí, vị trí
  → (tuỳ) Lưu yêu thích / Chia sẻ cho người ở cùng / Nhắn hỏi
  → Chọn ngày + giờ xem
  → Đăng nhập (Telegram / Google / SMS) nếu chưa
  → Xác nhận (họ tên, SĐT, số người, ghi chú) trong 15 phút giữ chỗ
  → Trang thành công: thêm vào lịch, chỉ đường, điều cần mang
  → Nhận nhắc lịch → Đến xem → Được mời đánh giá buổi xem
```

### 3.3. Hành trình chính (quản lý)

```
Mở app sáng → tab Hôm nay (lịch hôm nay, việc phải gọi, tin nhắn chưa trả lời)
  → Gọi nhắc → ghi kết quả → dẫn xem → ghi kết quả xem
  → Lịch: thấy phòng nào sắp hết lịch rảnh → mở thêm
```

---

## 4. Sơ đồ trang

### 4.1. Phía khách

| Đường dẫn | Trang | Trạng thái |
|---|---|---|
| `/` | Trang chủ tòa nhà | Có, nâng cấp |
| `/p/[slug]` | Trang phòng | Có, nâng cấp lớn |
| `/p/[slug]/anh` | Tất cả ảnh của phòng, chia theo khu vực | **Mới** |
| `/p/[slug]/chon-gio` | Chọn giờ xem | Có, nâng cấp |
| `/p/[slug]/nhan-tin` | Nhắn quản lý | Có |
| `/p/[slug]/danh-gia` | Tất cả đánh giá (hoặc hộp thoại trên trang phòng) | **Mới** |
| `/chu-nha` | Hồ sơ chủ nhà | **Mới** |
| `/dat-lich/[id]` | Xác nhận lịch (đang giữ chỗ) | Có |
| `/dat-lich/[id]/thanh-cong` | Đặt thành công | Có, nâng cấp |
| `/lich-hen`, `/lich-hen/[id]` | Lịch hẹn của tôi | Có |
| `/yeu-thich` | Phòng đã lưu | **Mới** (hiện chỉ có nút tim) |
| `/danh-gia/[bookingId]` | Viết đánh giá sau buổi xem | **Mới** |
| `/dang-nhap/*` | Đăng nhập | Có |
| `/tai-khoan` | Tài khoản | Có |
| `/noi-quy` | Nội quy tòa nhà và chính sách huỷ lịch | **Mới** |
| `/chinh-sach-bao-mat` | Bảo mật | Có |

### 4.2. Phía quản lý (`/quan-ly`)

Thanh dưới 5 mục: **Hôm nay** · Lịch · Phòng · Khách · Khác. ("Việc cần làm" gộp vào Hôm nay.)

---

## 5. Hệ thống thiết kế

### 5.1. Chữ

- Font: **Be Vietnam Pro** (đã dùng, hỗ trợ dấu tiếng Việt tốt, phong cách hình học gần với chuẩn tham chiếu). Tải qua `next/font`, `display: swap`, chỉ các độ đậm 400, 500, 600, 700.
- Thang chữ (điện thoại / máy tính):

| Token | Dùng cho | Cỡ / dòng | Đậm |
|---|---|---|---|
| `display` | Tên tòa nhà trên ảnh bìa | 32/36 · 48/52 | 700 |
| `h1` | Tên phòng | 22/26 · 26/30 | 600 |
| `h2` | Tiêu đề mục ("Nơi này có gì") | 20/24 · 22/26 | 600 |
| `h3` | Tiêu đề thẻ, tên tiện ích nổi bật | 16/20 | 600 |
| `body` | Nội dung | 16/24 | 400 |
| `body-strong` | Giá, nhãn quan trọng | 16/24 | 600 |
| `small` | Chú thích, thời gian | 14/18 | 400 |
| `micro` | Nhãn trên ảnh (1/12) | 12/16 | 500 |

- Chữ tối thiểu 14px với nội dung, 12px chỉ cho nhãn phụ. Không viết hoa toàn bộ câu dài; chữ in hoa chỉ cho nhãn ngắn ≤ 3 từ.
- Giá viết `7.500.000 ₫` trên thẻ đặt lịch và `7,5 tr` trên thẻ phòng thu gọn. Hai cách không trộn trong cùng một khối.

### 5.2. Icon

- Một bộ icon **nét (outline) 1,5px, lưới 24px, đầu tròn**, cùng phong cách, tự vẽ hoặc lấy từ bộ mã nguồn mở (Lucide / Tabler) rồi gom vào `app/components/icons.tsx`. Không dùng icon của Airbnb.
- Cỡ: 24px trong danh sách tiện ích, 20px trong nút, 16px cạnh chữ nhỏ. Màu theo `--ink`; icon "không có" có gạch chéo và màu `--ink-subtle`.
- Icon bắt buộc có (tối thiểu): ban công, cửa kính/nắng, bếp từ, bồn rửa, tủ lạnh, máy lạnh, máy giặt riêng, khu giặt chung, tủ đồ, giường, camera, PCCC/bình chữa cháy, sân thượng, chỗ để xe, thang máy, vân tay, wifi, người (sức chứa), trẻ em, thú cưng, giờ giấc, diện tích, tiền, lịch, đồng hồ, bản đồ, ghim, chợ/siêu thị, trung tâm thương mại, bệnh viện, trường học, xe buýt/metro, tim, chia sẻ, sao, khiên (an toàn), tin nhắn, điện thoại.
- Icon trang trí có `aria-hidden="true"`; icon đứng một mình trong nút phải có `aria-label`.

### 5.3. Màu

Giữ token hiện có trong `globals.css`. Quy định dùng:

- `--ink` cho chữ chính; `--ink-muted` cho phụ. Không dùng xám nhạt hơn `--ink-subtle` cho chữ.
- `--accent` (hồng riêng của Nhà 28, **không dùng đúng mã màu của Airbnb**) chỉ cho: nút hành động chính, tab đang chọn, ô "hôm nay", tim đã lưu. Không dùng cho chữ thường.
- `--brand` (xanh) cho liên kết và trạng thái chọn trong lịch.
- `--success`, `--warning`, `--danger` cho trạng thái phòng/lịch, luôn kèm chữ hoặc icon, không chỉ dựa vào màu.
- Có chế độ tối (đã có), mọi màn mới phải kiểm tra cả hai chế độ.

### 5.4. Khoảng cách, bo góc, bóng

- Lưới 4px. Lề trang: 24px điện thoại, 40px tablet, 80px máy tính. Cột nội dung tối đa 1120px.
- Khoảng giữa các mục lớn của trang phòng: 32px, ngăn bằng đường kẻ `--border-subtle` 1px (như hiện tại).
- Bo góc: ảnh 12px, thẻ 12px, nút 8px, chip/pill 999px.
- Bóng chỉ cho phần nổi: thẻ đặt lịch dính, thanh dưới, hộp thoại.

### 5.5. Thành phần dùng chung

| Thành phần | Mô tả ngắn |
|---|---|
| `Button` | primary (nền accent), secondary (viền), ghost (chỉ chữ gạch chân), cỡ 48px điện thoại / 44px máy tính |
| `Chip` | Bộ lọc, chọn ngày; trạng thái chọn có viền đậm 2px |
| `RoomCard` | Ảnh trượt 4:3 + tim + nhãn trạng thái + tên + 1 dòng tóm tắt + giá |
| `Feature` | Icon 24 + tiêu đề + 1 dòng mô tả (đã có `.feat`) |
| `AmenityItem` | Icon 24 + nhãn; biến thể "không có" |
| `Sheet` | Hộp thoại trượt từ dưới trên điện thoại, hộp giữa màn hình trên máy tính; có nút đóng, bẫy focus, Esc để đóng |
| `DateStrip` | Dải ngày cuộn ngang 7 ngày + nút "Xem lịch" |
| `SlotGrid` | Lưới giờ trống |
| `RatingSummary` | Điểm trung bình + số đánh giá + điểm theo hạng mục |
| `HostCard` | Ảnh, tên, năm bắt đầu cho thuê, tỉ lệ phản hồi, nút nhắn tin |
| `Skeleton` | Khối xám nhấp nháy nhẹ, tôn trọng `prefers-reduced-motion` |
| `Toast` | Thông báo ngắn ("Đã lưu"), `role="status"` |

---

## 6. Trang chủ tòa nhà `/`

Giữ cấu trúc hiện tại, thêm các khối sau theo thứ tự:

1. **Ảnh bìa** (đã có) + tên + vùng + nút "Xem phòng".
2. **Thanh tóm tắt nhanh** ngay dưới bìa: `4 phòng · 25 m² · từ 6,5 tr/tháng · Bình Trưng (Q2 cũ)`. Số phòng và giá "từ" tính tự động từ phòng còn trống.
3. **Ưu đãi** (nếu có, chủ nhà bật/tắt và đặt hạn): dải thông báo "Giảm 500.000 ₫/tháng trong 3 tháng đầu cho khách cọc trước 15/1/2027". Tự ẩn sau hạn.
4. **Giới thiệu** (đã có).
5. **Vì sao chọn Nhà 28**: 3–4 `Feature` (ví dụ: chủ nhà cho thuê trực tiếp; mọi phòng có ban công; tự đặt giờ xem, không chờ duyệt; camera 24/7 và PCCC).
6. **Phòng**: lưới `RoomCard`.
   - Thẻ có ảnh trượt (tối đa 5 ảnh, chấm chỉ vị trí), tim, nhãn trạng thái ("Còn trống", "Đang giữ tới 20/12", "Đã thuê"), tên, dòng tóm tắt (`Tách bếp · 25 m² · máy giặt riêng`), giá (`7,5 tr/tháng`, nếu có ưu đãi: `7 tr` 3 tháng đầu, giá gốc gạch ngang).
   - **Bộ lọc nhanh** dạng chip phía trên lưới: Tất cả · Tách bếp · Bếp trong phòng · Còn trống. Không cần trang tìm kiếm vì chỉ có vài phòng.
   - Phòng đã thuê hiện mờ ở cuối, không bấm được (đã có).
7. **Không gian chung** (bento, đã có).
8. **Tiện ích tòa nhà** (đã có) + mục "Đang hoàn thiện" (thang máy, bãi xe vân tay, dự kiến giữa tháng 2/2027).
9. **Đánh giá** (khi có ít nhất 3 đánh giá; xem mục 13).
10. **Vị trí và xung quanh** (đã có, nâng cấp theo mục 10).
11. **Chủ nhà** (`HostCard` rút gọn, link `/chu-nha`).
12. **Câu hỏi thường gặp** (accordion, 5–8 câu: hợp đồng bao lâu, cọc mấy tháng, có nuôi thú cưng không, mấy người ở được, đậu xe ô tô không, điện tính giá nào, xem phòng có mất phí không).
13. **Chân trang** (đã có) + nội quy + Zalo.

---

## 7. Trang phòng `/p/[slug]`

Trang quan trọng nhất. Thứ tự khối cố định như dưới đây.

### 7.1. Bố cục

- **Điện thoại (< 744px):** ảnh trượt toàn chiều rộng ở trên cùng (đã có), nội dung một cột, **thanh dưới cố định** (giá + nút).
- **Tablet (744–1127px):** lưới ảnh 1 lớn + 2 nhỏ, một cột nội dung, thanh dưới cố định.
- **Máy tính (≥ 1128px):** tiêu đề + nút chia sẻ/lưu ở trên; **lưới ảnh 5 ô** (1 ảnh lớn trái chiếm 50%, 4 ảnh nhỏ phải), nút "Hiện tất cả ảnh"; dưới là **2 cột**: nội dung 58% bên trái, **thẻ đặt lịch dính (sticky)** bên phải 33%.

### 7.2. Các khối, theo thứ tự

| # | Khối | Nội dung | Ghi chú |
|---|---|---|---|
| 1 | Thanh trên | Nút quay lại (về `/` hoặc trang trước), Chia sẻ, Lưu | Trên điện thoại nằm đè lên ảnh, nền tròn trắng 32px |
| 2 | Ảnh | Xem mục 8 | |
| 3 | Tiêu đề | `h1` tên phòng, ví dụ "Phòng 201 · Tách bếp, ban công nắng sớm" | Tên ngắn ≤ 50 ký tự |
| 4 | Tóm tắt | `25 m² · Tối đa 2 người lớn + 1 trẻ em · Tách bếp · Tầng 2` | Mỗi mục là dữ liệu có cấu trúc, không gõ tay |
| 5 | Trạng thái | Pill: "Còn trống, vào ở ngay" / "Trống từ 01/01/2027" / "Đang giữ tới 20/12" | |
| 6 | Đánh giá rút gọn | `★ 4,9 · 12 đánh giá` (bấm mở mục 13) | Chưa có đánh giá: "Phòng mới · Chưa có đánh giá" |
| 7 | Chủ nhà rút gọn | Ảnh tròn 40px + "Chủ nhà: Anh/Chị …" + "Cho thuê trực tiếp" | |
| 8 | Điểm nổi bật | 3 `Feature`: chọn theo dữ liệu phòng, ví dụ "Ban công riêng, nắng sớm", "Đặt lịch xem ngay, không chờ duyệt", "Máy giặt riêng trong phòng" (chỉ 301) | Tối đa 3 |
| 9 | Ưu đãi | Thẻ nền `--surface-note`: giá ưu đãi, hạn, điều kiện | Chỉ khi đang có |
| 10 | Mô tả | 5–6 dòng đầu + nút "Hiện thêm" mở `Sheet` đủ nội dung | Mô tả nên có các đoạn: Phòng, Tòa nhà, Đi lại |
| 11 | Không gian trong phòng | Thẻ ngang cuộn được: Phòng ngủ, Bếp, Ban công, Phòng tắm, mỗi thẻ 1 ảnh + 1 dòng | Học mẫu "Where you'll sleep" |
| 12 | Tiện ích | 10 tiện ích đầu + "Hiện tất cả N tiện ích" (mục 9) | |
| 13 | Chi phí hằng tháng | Bảng giá thuê, điện, nước, dịch vụ, internet, gửi xe (đã có) + **ước tính tháng đầu** (mục 15.2) | |
| 14 | Lịch trống | `DateStrip` + 3–6 giờ gần nhất, bấm là sang bước giữ chỗ (mục 11) | Thay cho việc chỉ có nút |
| 15 | Đánh giá | Mục 13 | |
| 16 | Vị trí | Bản đồ + địa điểm xung quanh + thời gian đi lại (mục 10) | |
| 17 | Chủ nhà | `HostCard` đầy đủ (mục 14) | |
| 18 | Điều cần biết | 3 cột: Nội quy · An toàn · Chính sách huỷ lịch, mỗi cột 3 dòng + "Xem thêm" (mục 15) | |
| 19 | Phòng khác ở Nhà 28 | `RoomCard` của các phòng còn trống khác | Chỉ khi có |
| 20 | Báo sai thông tin | Liên kết nhỏ "Thông tin chưa đúng? Báo cho chúng tôi" → form nhắn tin có sẵn chủ đề | |

### 7.3. Thẻ đặt lịch (máy tính) và thanh dưới (điện thoại)

**Thẻ dính (máy tính)**

```
┌───────────────────────────────┐
│ 7.500.000 ₫ / tháng           │
│ 3 tháng đầu: 7.000.000 ₫      │
│ ★ 4,9 · 12 đánh giá           │
│ ┌─────────────┬─────────────┐ │
│ │ NGÀY XEM    │ GIỜ         │ │
│ │ Thứ 6, 19/12│ 17:00       │ │
│ └─────────────┴─────────────┘ │
│ [   Đặt lịch xem phòng   ]    │
│ Chưa phải đặt cọc, miễn phí   │
│ ───────────────────────────── │
│ Cọc 1 tháng        7.500.000  │
│ Thuê tháng 1       7.000.000  │
│ Phí dịch vụ          100.000  │
│ Nước (2 người)       200.000  │
│ Điện                theo số   │
│ ───────────────────────────── │
│ Tháng đầu ≈ 14,8 tr + điện    │
└───────────────────────────────┘
```

- Chọn ngày/giờ ngay trong thẻ (mở popover lịch); bấm "Đặt lịch xem phòng" đi thẳng vào bước giữ chỗ.
- Dòng trấn an dưới nút: "Xem phòng miễn phí, chưa cần đặt cọc".
- Nút "Nhắn quản lý" dạng ghost dưới thẻ.

**Thanh dưới (điện thoại)** (đã có, bổ sung):
- Trái: giá (ưu đãi nếu có, giá gốc gạch ngang) + dòng phụ "Giờ trống gần nhất: Thứ 6, 17:00" (thay cho "Cọc 1 tháng", cọc chuyển xuống mục chi phí).
- Phải: nút "Chọn giờ xem". Khi khách đã có lịch: "Xem lịch của bạn" (đã có).
- Chiều cao 80px + `env(safe-area-inset-bottom)`.

### 7.4. Trạng thái đặc biệt của trang phòng

| Trường hợp | Hiển thị |
|---|---|
| Phòng đã thuê / link tắt | Đã có thông báo; thêm danh sách "Phòng khác còn trống" và nút "Báo tôi khi có phòng" (lưu vào Khách quan tâm) |
| Phòng đang giữ | Pill cảnh báo + vẫn cho đặt xem để dự phòng, ghi rõ "Nếu người giữ không thuê, bạn được ưu tiên" (cần chủ nhà xác nhận quy tắc này) |
| Không có giờ trống 7 ngày tới | Khối lịch: "Chưa mở giờ xem tuần này" + nút "Nhắn để hẹn giờ khác" |
| Đang sửa | "Phòng đang sửa, dự kiến xong …" |
| Lỗi tải | Trang lỗi thân thiện + nút thử lại (đã có `error.tsx`) |
| Đang tải | Skeleton đúng bố cục (đã có `loading.tsx`, cần khớp bố cục mới) |

---

## 8. Thư viện ảnh

### 8.1. Quy định ảnh (chủ nhà/quản lý)

- Tối thiểu **8 ảnh/phòng**, khuyến nghị 15–25. Tỉ lệ ngang 3:2 hoặc 4:3, cạnh dài ≥ 2000px.
- Thứ tự gợi ý: (1) toàn cảnh phòng có nắng, (2) ban công, (3) bếp, (4) góc ngủ, (5) phòng tắm, (6) cửa sổ/view, (7) tủ đồ, (8+) tòa nhà, sân thượng, khu giặt, lối vào.
- Mỗi ảnh có **nhãn khu vực** (Phòng ngủ, Bếp, Ban công, Phòng tắm, Tòa nhà, Xung quanh) và **mô tả ngắn** (làm chữ thay thế `alt`).
- Ảnh phải là ảnh thật của đúng phòng. Ảnh của phòng mẫu/phòng khác phải ghi "Ảnh minh họa phòng cùng loại".
- Hệ thống tự nén sang WebP/AVIF, tạo các cỡ 400/800/1200/2000px, giữ ảnh gốc.

### 8.2. Hiển thị

- **Điện thoại:** trượt ngang có snap (đã có), bộ đếm `3 / 18` góc dưới phải; chạm ảnh mở trang `/p/[slug]/anh`.
- **Máy tính:** lưới 5 ô; di chuột vào ảnh tối nhẹ; nút "Hiện tất cả ảnh" góc dưới phải.
- **Trang tất cả ảnh `/p/[slug]/anh`:** hàng chip khu vực ở trên (Phòng ngủ · Bếp · Ban công …), bấm chip cuộn tới nhóm; mỗi nhóm có tiêu đề + mô tả ngắn + lưới ảnh; bấm ảnh mở **chế độ xem toàn màn hình** (nền đen, vuốt/phím mũi tên chuyển ảnh, Esc/nút X đóng, bộ đếm, chú thích).
- Ảnh đầu `fetchpriority="high"`, các ảnh sau `loading="lazy"` (đã có). Có `width`/`height` để không nhảy bố cục.

---

## 9. Tiện ích

### 9.1. Danh mục chuẩn

Chuyển `rooms.amenities` từ chữ tự do sang **mã cố định** (giống `building.amenities` đã có), mỗi mã có icon và nhóm:

| Nhóm | Mã | Nhãn hiển thị |
|---|---|---|
| Phòng | `ban_cong` | Ban công riêng |
| | `cua_kinh_lon` | Cửa kính lớn, nhiều nắng |
| | `may_lanh` | Máy lạnh |
| | `tu_do_go` | Tủ đồ gỗ |
| | `giuong` | Giường (ghi cỡ) |
| Bếp | `bep_tach_rieng` | Bếp tách riêng |
| | `bep_trong_phong` | Bếp trong phòng |
| | `bep_tu` | Bếp từ |
| | `bon_rua` | Bồn rửa |
| | `tu_lanh` | Tủ lạnh |
| Giặt | `may_giat_rieng` | Máy giặt riêng |
| | `khu_giat_chung` | Khu giặt chung |
| An toàn | `camera_24_7` | Camera 24/7 (khu vực chung) |
| | `pccc` | Hệ thống PCCC |
| Tòa nhà | `san_thuong` | Sân thượng |
| | `cho_de_xe` | Chỗ để xe máy |
| | `thang_may` | Thang máy |
| | `van_tay` | Bãi xe / cửa vân tay |
| Kết nối | `wifi` | Wifi |

- Mỗi tiện ích có thêm trạng thái: `co` (có), `dang_hoan_thien` (kèm ngày dự kiến), `khong_co`.
- **Thang máy và vân tay hiện ở trạng thái `dang_hoan_thien`** với dòng "Dự kiến giữa tháng 2/2027" cho tới khi chủ nhà chuyển sang `co`.

### 9.2. Hiển thị

- Trên trang: lưới 2 cột (máy tính) / 1 cột (điện thoại), 10 tiện ích đầu theo thứ tự ưu tiên khách quan tâm: ban công, bếp, máy lạnh, máy giặt, tủ lạnh, camera, PCCC, chỗ để xe, sân thượng, wifi.
- Nút "Hiện tất cả 18 tiện ích" mở `Sheet` chia nhóm; cuối sheet có nhóm **"Không có"** (gạch ngang) cho những thứ khách hay hỏi nhưng không có, ví dụ "Không nuôi thú cưng", "Không có chỗ đậu ô tô" (nếu đúng).

---

## 10. Vị trí và xung quanh

- **Bản đồ:** nhúng Google Maps (đã có), ghim tại tòa nhà. Không cần ẩn vị trí chính xác vì đây là nhà cho thuê dài hạn đã công khai địa chỉ (khác Airbnb), nhưng **không ghi số phòng trên bản đồ**.
- **Địa chỉ:** "28 Đường 39, Bình Trưng (Quận 2 cũ), TP. Thủ Đức", nút "Sao chép địa chỉ" và "Chỉ đường".
- **Địa điểm xung quanh** (dữ liệu `building.nearby`, mở rộng thêm loại và icon):

| Loại | Ví dụ | Ghi |
|---|---|---|
| Siêu thị | Kingfood | thời gian đi bộ/xe máy, **chủ nhà đo thực tế rồi nhập** |
| Trung tâm thương mại | Vincom+ Quận 2 (307 Nguyễn Duy Trinh) | như trên |
| Bệnh viện | BV Lê Văn Thịnh | như trên |
| Đường lớn | Nguyễn Duy Trinh, Lê Văn Thịnh | |
| Chợ, trường học, công viên | (bổ sung khi có) | |

- **Đi làm:** khối "Thời gian đi lại (xe máy, giờ cao điểm)" tới Thủ Thiêm, Quận 1, Cát Lái. Số phút do chủ nhà đo, ghi kèm "ước tính". Không tự bịa số.
- Mỗi dòng: icon loại + tên + "5 phút đi bộ" / "7 phút xe máy". Sắp xếp theo khoảng cách.
- Mục "Khu phố" ngắn 2–3 câu (yên tĩnh không, hẻm rộng bao nhiêu, xe ô tô vào được không), do chủ nhà viết.

---

## 11. Lịch trống và chọn giờ xem

Mô hình: khách đặt **giờ đi xem phòng** (60 phút), không đặt ngày thuê. Các quy tắc hiện có giữ nguyên: chỉ đặt từ 4 giờ tới 7 ngày tới (BR-10, BR-11), giữ chỗ 15 phút, người khác đã chốt thì ẩn, đang có người giữ thì mờ (BR-08).

### 11.1. Trên trang phòng (mới)

- `DateStrip`: 7 ngày tới, mỗi ô ghi thứ + ngày + chấm số giờ trống (0 = mờ, không bấm được). Ngày đầu tiên có giờ trống được chọn sẵn.
- Dưới dải: tối đa 6 nút giờ của ngày đang chọn (`17:00`, `18:00` …) + "Xem tất cả giờ".
- Bấm giờ = gọi tạo giữ chỗ luôn (nếu chưa đăng nhập: chuyển đăng nhập, quay lại tự giữ đúng giờ đó).

### 11.2. Trang `/p/[slug]/chon-gio` (nâng cấp)

- Đầu trang: ảnh nhỏ + tên phòng + giá (để khách không mất ngữ cảnh).
- Dải ngày như trên + lưới giờ chia **Sáng / Chiều / Tối**.
- Giờ đang có người giữ: chữ mờ + nhãn "Đang có người giữ, thử lại sau ít phút".
- Không còn giờ nào: thông báo + nút "Nhắn quản lý để hẹn giờ khác" + "Báo tôi khi có giờ mới".
- Ghi chú nhỏ: "Mỗi buổi xem 60 phút · Giờ Việt Nam".

### 11.3. Hành vi

- Cập nhật giờ trống khi người dùng quay lại tab (đã có `auto-refresh`).
- Hai người bấm cùng giờ: người sau thấy thông báo "Giờ này vừa có người chọn" và danh sách giờ gần nhất khác (BR-06 đã xử lý phía DB).

---

## 12. Quy trình đặt lịch xem

```
[Chọn giờ] → [Đăng nhập nếu cần] → [Xác nhận: giữ chỗ 15 phút] → [Thành công]
```

### 12.1. Đăng nhập

- 3 cách: Telegram, Google, số điện thoại (SMS) (đã có). Thứ tự hiện theo kênh khách đến (`utm`) nếu biết, mặc định Telegram trước.
- Màn đăng nhập ghi rõ **vì sao cần**: "Để giữ giờ cho bạn và nhắc lịch. Chúng tôi không đăng gì lên tài khoản của bạn."
- Sau đăng nhập quay đúng bước dang dở (đã có `safe-redirect`).

### 12.2. Màn xác nhận `/dat-lich/[id]`

Bố cục học mẫu "Confirm and pay" nhưng **không có thanh toán**:

- Trên cùng: đồng hồ đếm ngược giữ chỗ (đã có), dạng pill, không gây hoảng (chỉ đổi màu cảnh báo khi < 3 phút).
- Cột trái: **Chuyến xem của bạn**: ngày, giờ (nút "Sửa" quay lại chọn giờ); **Thông tin liên hệ**: họ tên, SĐT (điền sẵn nếu có), **số người đi xem** (1–3), **dự định ở** (số người, có trẻ em không, ngày muốn vào ở), ghi chú.
- Cột phải (máy tính) / khối đầu (điện thoại): thẻ phòng (ảnh, tên, giá) + tóm tắt chi phí.
- **Chính sách huỷ** ngắn: "Đổi hoặc huỷ miễn phí trước giờ xem 2 tiếng. Tối đa 2 lần đổi." (đúng BR-21, BR-23, BR-24).
- Nút "Xác nhận lịch xem". Dưới nút: "Bằng việc xác nhận, bạn đồng ý với Nội quy xem phòng".
- Khách từng vắng mặt (BR-26): ghi rõ "Lịch của bạn cần chủ nhà xác nhận, thường trong vòng X giờ" thay vì hứa "chốt luôn".

### 12.3. Màn thành công

- Dấu tích + "Đã đặt lịch xem Phòng 201" + ngày giờ lớn.
- Nút: **Thêm vào lịch** (.ics, đã có) · **Chỉ đường** · **Nhắn quản lý** · **Chia sẻ cho người đi cùng**.
- Khối "Điều gì xảy ra tiếp theo": (1) quản lý gọi nhắc trước 1 giờ, (2) đến cổng gọi số …, (3) nếu ưng thì đặt cọc 1 tháng, hợp đồng 1 năm, (4) mang CCCD khi ký hợp đồng.
- Gợi ý: "Lưu các phòng khác để so sánh".

### 12.4. Lỗi và trạng thái

| Mã lỗi hiện có | Thông báo cho khách |
|---|---|
| `HOLD_EXPIRED` | "Hết 15 phút giữ chỗ. Giờ này vẫn còn trống, bấm để giữ lại." (hoặc "đã có người khác chọn" + giờ khác) |
| `TOO_LATE` | "Còn dưới 2 tiếng tới giờ xem nên không đổi được trên web. Gọi/nhắn quản lý nhé." |
| Đã có lịch phòng này (BR-39) | Chuyển tới lịch hiện có |
| Mất mạng | Giữ dữ liệu đã nhập, nút thử lại |

---

## 13. Đánh giá

Tòa nhà mới, nên đánh giá phải **thật và có kiểm chứng**. Không nhập đánh giá giả, không mua đánh giá.

### 13.1. Ai được viết

- **Đánh giá buổi xem**: khách có lịch ở trạng thái đã đến xem (`viewing_result` khác `no_show`). Gửi lời mời 2 giờ sau buổi xem, hạn 14 ngày.
- **Đánh giá ở thật**: người thuê đã ở ≥ 1 tháng (quản lý gắn cờ "đang thuê" cho khách). Hiện huy hiệu "Đang ở tại Nhà 28".
- Mỗi lịch xem / hợp đồng một đánh giá. Sửa được trong 48 giờ.

### 13.2. Nội dung

- Điểm tổng 1–5 sao + điểm hạng mục: **Đúng như ảnh/mô tả**, **Sạch sẽ**, **Vị trí**, **Chủ nhà/quản lý**, **Giá trị so với giá**, (người ở thật thêm) **Yên tĩnh**, **An ninh**.
- Lời nhận xét 20–1000 ký tự, tên hiển thị dạng "Minh · tháng 12/2026", ảnh đại diện nếu có.
- Chủ nhà được **trả lời công khai** một lần mỗi đánh giá.

### 13.3. Hiển thị

- < 3 đánh giá: chỉ hiện "Phòng mới · Chưa đủ đánh giá" và các nhận xét đã có, không hiện điểm trung bình.
- ≥ 3: `RatingSummary` (điểm lớn + thanh điểm từng hạng mục) + 6 nhận xét gần nhất dạng lưới 2 cột (máy tính) / trượt ngang (điện thoại) + "Hiện tất cả N đánh giá" (sheet có tìm kiếm và sắp xếp Mới nhất/Cao nhất/Thấp nhất).
- Đánh giá tòa nhà = gộp mọi phòng; trang phòng ưu tiên đánh giá của chính phòng đó, sau đó tới phòng cùng loại.

### 13.4. Kiểm duyệt

- Tự ẩn nội dung có số điện thoại, đường link, lời lẽ xúc phạm; quản lý duyệt lại.
- **Không được ẩn đánh giá chỉ vì điểm thấp.** Chỉ ẩn khi vi phạm quy định nội dung, có ghi nhật ký (`audit_log`).

---

## 14. Chủ nhà

### 14.1. `HostCard` trên trang phòng

- Ảnh đại diện thật, tên gọi (ví dụ "Anh Khánh"), "Cho thuê từ 2026", số đánh giá về chủ nhà, huy hiệu "Đã xác minh số điện thoại".
- Chỉ số tự tính: **tỉ lệ phản hồi** và **thời gian phản hồi thường gặp** (từ bảng `messages`, 30 ngày gần nhất); ẩn khi chưa đủ 10 tin.
- 2–3 câu giới thiệu do chủ nhà viết (ví dụ vì sao xây Nhà 28, sống gần đó không).
- Danh sách quản lý (người dẫn xem): ảnh + tên, để khách nhận ra khi gặp.
- Nút "Nhắn chủ nhà" (vào `/p/[slug]/nhan-tin`) và "Zalo".
- Dòng an toàn: "Để bảo vệ bạn, đừng chuyển tiền cọc trước khi xem phòng và ký hợp đồng."

### 14.2. Trang `/chu-nha`

Ảnh lớn, giới thiệu, ngôn ngữ nói được, khu vực sống, danh sách phòng, mọi đánh giá về chủ nhà.

---

## 15. Nội quy, chi phí, chính sách huỷ, an toàn

### 15.1. Nội quy (dữ liệu có cấu trúc, chủ nhà sửa được)

- Tối đa 2 người lớn + 1 trẻ em.
- Không nuôi thú cưng (kể cả mèo).
- Giờ giấc tự do (nếu đúng); giờ yên tĩnh (ví dụ 22:00–6:00) nếu có.
- Không hút thuốc trong phòng (cần chủ nhà xác nhận).
- Khách đến chơi: quy định (cần chủ nhà xác nhận).

### 15.2. Chi phí và hợp đồng

- Giá thuê, ưu đãi, điện 3.500 ₫/số, nước 100.000 ₫/người, dịch vụ 100.000 ₫/phòng, cọc 1 tháng, hợp đồng thường 1 năm.
- **Công cụ ước tính** trên trang phòng: chọn số người (1–3) và mức dùng điện (Ít ~100 số / Vừa ~200 số / Nhiều ~300 số) → hiện tổng tiền **tháng đầu** (cọc + tháng 1) và **hằng tháng**. Ghi rõ "ước tính, tiền điện tính theo đồng hồ thực tế".
- Có ưu đãi: hiện giá sau giảm cho 3 tháng đầu và giá từ tháng 4.

### 15.3. Chính sách đổi/huỷ lịch xem (đang áp dụng)

- Đổi/huỷ trên web tới trước giờ xem 2 tiếng; huỷ trong 2 tiếng vẫn được nhưng ghi "huỷ muộn".
- Tối đa 2 lần đổi một lịch.
- Vắng mặt không báo: lần sau cần chủ nhà xác nhận.

### 15.4. An toàn

Camera 24/7 khu vực chung, PCCC, cửa/bãi xe vân tay (đang hoàn thiện), cảnh báo lừa đảo cọc (mục 14.1).

---

## 16. Yêu thích, chia sẻ, so sánh phòng

- **Tim**: trên thẻ phòng và trang phòng (đã có trên trang phòng). Chưa đăng nhập: lưu tạm trên máy, đăng nhập xong gộp vào tài khoản. Hiện `Toast` "Đã lưu · Xem danh sách".
- **Trang `/yeu-thich`**: lưới thẻ các phòng đã lưu, kèm trạng thái mới nhất (ví dụ "Vừa được thuê").
- **Chia sẻ**: Web Share API trên điện thoại (đã có), máy tính mở sheet: Sao chép link, Zalo, Messenger, Telegram. Link chia sẻ giữ `utm_source=share`.
- **So sánh** (giai đoạn sau): chọn 2 phòng từ Yêu thích → bảng so sánh giá, loại bếp, tầng, máy giặt, ban công, giờ trống gần nhất.

---

## 17. Tài khoản khách

- `/lich-hen`: tab **Sắp tới** / **Đã qua**; mỗi thẻ: ảnh phòng, ngày giờ, trạng thái (Đang giữ / Đã đặt / Chờ chủ nhà xác nhận / Đã huỷ / Đã xem), nút Đổi · Huỷ · Chỉ đường · Nhắn tin · (đã qua) Viết đánh giá.
- Tin nhắn: khung chat theo phòng, hiện thời gian, trạng thái đã đọc, quản lý trả lời qua Telegram vẫn hiện ở đây (đã có).
- `/tai-khoan`: họ tên, SĐT, cách đăng nhập đã liên kết, xoá tài khoản và dữ liệu.

---

## 18. Phía quản lý

Học mẫu "Today" của app chủ nhà: mở lên là biết hôm nay phải làm gì.

### 18.1. Tab **Hôm nay** (mới, thay "Việc cần làm")

1. **Lời chào + ngày**: "Thứ 5, 17/12 · 3 lịch xem hôm nay".
2. **Cần làm ngay** (đỏ/cam): lịch cần gọi nhắc trong 1 giờ tới, lịch chờ chủ nhà duyệt sắp hết hạn, tin nhắn khách chưa trả lời > 30 phút.
3. **Lịch hôm nay**: dòng thời gian theo giờ; mỗi lịch: giờ, phòng, khách, SĐT (bấm gọi), trạng thái gọi nhắc, nút ghi kết quả xem (Thích / Đang cân nhắc / Không thích / Vắng mặt).
4. **Ngày mai** (rút gọn).
5. **Cảnh báo lịch rảnh**: "Phòng 203 chỉ mở lịch tới 19/12 (còn 2 ngày)" + nút "Mở thêm".
6. **Khách cần theo dõi**: khách "Đang cân nhắc" quá 3 ngày chưa liên hệ lại.

Huy hiệu số trên tab Hôm nay = số việc "Cần làm ngay".

### 18.2. Tab **Lịch**

- Chế độ **Tháng** (đã có) và **Theo phòng** (mới).
- **Theo phòng:** mỗi phòng một hàng; thanh ngang thể hiện các ngày đã mở giờ rảnh, ô có lịch đặt tô đậm, cuối thanh ghi **"Mở tới 24/12"**. Phòng mở < 3 ngày tới hiện màu cảnh báo. Phòng đã thuê/đang sửa hiện mờ.
- Ô **hôm nay** có viền `--accent`.
- Bấm một ngày/ô mở sheet: các giờ rảnh, lịch đã đặt, nút thêm/bớt giờ (theo quyền QL-34).

### 18.3. Tab **Phòng**

- Thẻ phòng: ảnh, tên, giá, trạng thái, lượt xem trang 7 ngày, số lịch 7 ngày, "mở lịch tới …", điểm hoàn thiện tin đăng (%).
- **Điểm hoàn thiện tin đăng**: đủ 8 ảnh có nhãn (25%), mô tả ≥ 300 ký tự (15%), tiện ích ≥ 10 (15%), chi phí đủ (15%), địa điểm xung quanh có thời gian (10%), có giờ rảnh 7 ngày tới (20%). Hiện việc còn thiếu dạng checklist.
- Form sửa phòng (đã có) thêm: tầng, loại bếp, sức chứa, ngày trống từ, tiện ích dạng chọn có trạng thái, nhãn ảnh, ưu đãi (giá ưu đãi, số tháng, hạn).

### 18.4. Tab **Khách**

Đã có; thêm cột nguồn khách (utm), kết quả xem, đánh giá đã viết.

---

## 19. Mobile-first và responsive

- Thiết kế cho 390px trước (token `--size-screen`), kiểm tra 360px (Android phổ biến) và 320px (không vỡ bố cục).
- Điểm ngắt: `< 744` điện thoại · `744–1127` tablet · `≥ 1128` máy tính · `≥ 1440` giới hạn 1120px nội dung.
- Vùng chạm ≥ 44×44px (token `--size-tap`), khoảng cách giữa hai vùng chạm ≥ 8px.
- Thanh dưới và nút chính nằm trong tầm ngón cái; không đặt hành động chính ở góc trên.
- Hỗ trợ `safe-area-inset` cho iPhone có tai thỏ.
- Bàn phím: trường SĐT `inputmode="tel"`, trường mã OTP `inputmode="numeric" autocomplete="one-time-code"`.
- Mở trong trình duyệt của Zalo/Facebook/Messenger/Threads phải hoạt động (đăng nhập Google trong in-app browser hay bị chặn: hiện hướng dẫn "Mở bằng trình duyệt" hoặc ưu tiên Telegram/SMS).
- PWA cơ bản cho phía quản lý: thêm vào màn hình chính, icon, màu thanh trạng thái.

---

## 20. Trợ năng (WCAG 2.2 AA)

| Yêu cầu | Cách làm |
|---|---|
| Tương phản | Chữ thường ≥ 4,5:1, chữ lớn và icon ≥ 3:1, cả chế độ sáng và tối |
| Bàn phím | Mọi thao tác dùng được bằng Tab/Enter/Space/Esc/mũi tên; thứ tự focus hợp lý |
| Focus | Viền focus 2px rõ ràng (`:focus-visible`), không bị che bởi thanh dính (WCAG 2.4.11) |
| Ảnh | `alt` từ mô tả ảnh; ảnh trang trí `alt=""` |
| Thư viện ảnh | Nút trước/sau có nhãn; xem toàn màn hình bẫy focus, Esc đóng, trả focus về ảnh đã mở |
| Lịch | Dải ngày là `radiogroup`, mỗi ngày đọc "Thứ 6, 19 tháng 12, 4 giờ trống"; giờ đã kín `aria-disabled` |
| Sheet/hộp thoại | `role="dialog"`, `aria-modal`, tiêu đề gắn `aria-labelledby` |
| Thông báo | Đồng hồ giữ chỗ đọc mỗi phút, không mỗi giây (`aria-live="polite"`); lỗi form `aria-describedby` |
| Chuyển động | Tôn trọng `prefers-reduced-motion` (tắt trượt tự động, skeleton không nhấp nháy) |
| Ngôn ngữ | `<html lang="vi">` |
| Kích thước chữ | Phóng to 200% không mất nội dung; không khoá zoom |
| Mục tiêu kéo | Mọi thao tác vuốt có nút thay thế (WCAG 2.5.7) |

Kiểm thử: axe (tự động trong Playwright), VoiceOver trên iPhone, TalkBack trên Android cho 3 luồng: xem phòng, đặt lịch, huỷ lịch.

---

## 21. Hiệu năng, SEO, chia sẻ mạng xã hội

- **Mục tiêu (4G, máy tầm trung):** LCP ≤ 2,5s, INP ≤ 200ms, CLS ≤ 0,1. Trang phòng JS phía khách ≤ 120 KB nén.
- Ảnh qua `next/image` hoặc dịch vụ ảnh của Supabase, `srcset` đúng cỡ; ảnh bìa preload.
- Trang phòng và trang chủ render phía máy chủ, cache ngắn (ISR 60s) + làm mới khi chủ nhà sửa phòng.
- **SEO:** tiêu đề "Phòng 201 · 25 m² ban công, tách bếp · Bình Trưng, Q2 · Nhà 28"; mô tả ≤ 160 ký tự; dữ liệu có cấu trúc JSON-LD (`Accommodation`/`Apartment` + `Offer` giá tháng + `AggregateRating` chỉ khi có đánh giá thật + `Place` địa chỉ, toạ độ); `sitemap.xml`, `robots.txt`; link canonical (đã có).
- **Open Graph:** ảnh 1200×630 tự tạo (đã có), thêm dải giá + trạng thái trên ảnh.

---

## 22. Đo lường

Giữ các sự kiện hiện có (`room_viewed` …) và thêm:

| Sự kiện | Khi nào | Thuộc tính |
|---|---|---|
| `photo_opened` | Mở ảnh toàn màn hình | room, index, category |
| `gallery_all_opened` | Mở trang tất cả ảnh | room |
| `amenities_expanded` | Bấm "Hiện tất cả tiện ích" | room |
| `cost_estimated` | Dùng công cụ ước tính | room, people, usage |
| `date_selected` / `slot_selected` | Chọn ngày/giờ | room, date, lead_days |
| `login_started` / `login_done` | Đăng nhập | method |
| `hold_created` / `hold_expired` | Giữ chỗ | room |
| `booking_confirmed` | Chốt lịch | room, source (utm) |
| `favorite_added` / `share_clicked` | | room, channel |
| `message_sent` | Gửi tin nhắn | room |
| `review_submitted` | Viết đánh giá | rating |

Phễu chuẩn: trang phòng → chọn giờ → đăng nhập → xác nhận → đến xem → đặt cọc. Báo cáo theo nguồn (utm) đã có ở phía quản lý.

---

## 23. Thay đổi dữ liệu (Supabase)

| Bảng | Thay đổi |
|---|---|
| `rooms` | thêm `floor smallint`, `kitchen_type text check in ('tach_rieng','trong_phong')`, `max_adults smallint`, `max_children smallint`, `available_from date`, `headline text` (≤ 50), `highlights text[]` (≤ 3 mã) |
| `room_amenities` (mới) | `room_id`, `code`, `state in ('co','dang_hoan_thien','khong_co')`, `expected_date date`, `note text`; thay dần cho `rooms.amenities text[]` |
| `room_photos` | thêm `category text`, `caption text` (≤ 120), `width int`, `height int` |
| `promotions` (mới) | `id`, `room_id null = cả tòa`, `discount_vnd`, `months`, `deadline date`, `active bool` |
| `building` | thêm `house_rules jsonb`, `neighborhood text`, `commute jsonb` (`[{to, minutes, mode}]`), `faq jsonb`; `nearby` thêm `type`, `minutes`, `mode` |
| `hosts` (mới) hoặc mở rộng `staff` | `display_name`, `photo_path`, `bio`, `since_year`, `public bool`, `languages text[]` |
| `reviews` (mới) | `id`, `booking_id unique`, `room_id`, `customer_id`, `kind in ('viewing','stay')`, `rating smallint 1–5`, `scores jsonb`, `body text`, `host_reply text`, `status in ('pending','published','hidden')`, `hidden_reason`, `created_at`, `edited_at` |
| `customers` | thêm `is_tenant bool`, `tenant_since date` |
| `favorites` | đã có; thêm hỗ trợ gộp từ lưu tạm |

Tất cả bảng mới bật RLS, không có policy (giữ cách làm hiện tại: truy cập qua máy chủ bằng service role). Thêm migration theo đánh số tiếp theo và cập nhật `nang-cap.sql`, `setup-all.sql`.

---

## 24. Tiêu chí nghiệm thu (tóm tắt)

**Trang phòng**
- [ ] Trên điện thoại 390px, tên phòng, giá và nút "Chọn giờ xem" thấy được mà không cần cuộn.
- [ ] Máy tính ≥ 1128px có lưới ảnh 5 ô và thẻ đặt lịch dính khi cuộn.
- [ ] Mọi khoản phí hiện trước khi bấm đặt lịch; tổng ước tính tháng đầu đúng công thức.
- [ ] Tiện ích có icon; "đang hoàn thiện" hiện ngày dự kiến; không hiện "có thang máy" khi chưa xong.
- [ ] Chọn được giờ ngay trên trang phòng; chưa đăng nhập thì sau đăng nhập tự giữ đúng giờ.

**Ảnh**
- [ ] Trang tất cả ảnh chia theo khu vực; xem toàn màn hình dùng được bằng vuốt, phím mũi tên, Esc.
- [ ] Không có ảnh nào thiếu `alt` (trừ trang trí).

**Đánh giá**
- [ ] Chỉ khách đã đến xem / đang thuê viết được; mỗi lịch một đánh giá.
- [ ] Dưới 3 đánh giá không hiện điểm trung bình; JSON-LD `AggregateRating` chỉ khi có đánh giá thật.

**Quản lý**
- [ ] Tab Hôm nay là màn mặc định, hiện đủ: cần làm ngay, lịch hôm nay, cảnh báo lịch rảnh.
- [ ] Lịch "Theo phòng" ghi rõ mỗi phòng mở lịch tới ngày nào; phòng còn < 3 ngày hiện cảnh báo.

**Chất lượng**
- [ ] Lighthouse điện thoại: Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95 cho `/` và `/p/[slug]`.
- [ ] axe không có lỗi mức serious/critical trên 3 luồng chính.
- [ ] Chạy đúng trong trình duyệt của Zalo, Facebook, Messenger, Threads.

---

## 25. Lộ trình ưu tiên

| Đợt | Nội dung | Lý do |
|---|---|---|
| **6A** (cao) | Trang phòng: tóm tắt có cấu trúc, tiện ích icon + trạng thái, chi phí ước tính, ưu đãi, lịch trống trên trang, thanh dưới hiện giờ gần nhất | Tác động trực tiếp tới tỉ lệ đặt lịch trong đợt ưu đãi tới 15/1/2027 |
| **6B** (cao) | Quản lý: tab Hôm nay, Lịch theo phòng "mở tới …", cảnh báo hết lịch rảnh | Không để mất khách vì phòng hết giờ trống |
| **6C** (trung bình) | Ảnh: nhãn khu vực, trang tất cả ảnh, xem toàn màn hình, lưới 5 ô máy tính | Tăng tin tưởng |
| **6D** (trung bình) | Chủ nhà, nội quy, chính sách huỷ, cảnh báo lừa đảo, FAQ trang chủ | Tăng tin tưởng, giảm câu hỏi lặp |
| **6E** (trung bình) | Đánh giá (viết, kiểm duyệt, hiển thị) | Cần có khách xem trước mới có dữ liệu |
| **6F** (thấp) | Yêu thích trang riêng, so sánh, PWA quản lý, JSON-LD đầy đủ | |

---

## 26. Câu hỏi còn mở (chủ nhà trả lời)

1. Thời gian thực tế (đi bộ/xe máy) tới Kingfood, Vincom+ Quận 2, BV Lê Văn Thịnh, Thủ Thiêm, Quận 1, Cát Lái?
2. Có cho hút thuốc ở ban công không? Quy định khách đến chơi, ngủ lại?
3. Có chỗ đậu ô tô không? Có wifi chung không, giá bao nhiêu?
4. Tên và ảnh nào dùng cho phần Chủ nhà? Có muốn hiện quản lý dẫn xem không?
5. Phòng đang được giữ: có cho người khác đặt xem dự phòng không?
6. Khách từng vắng mặt: chủ nhà thường xác nhận trong bao lâu (để ghi đúng trên màn xác nhận)?
7. Có muốn mời người thuê hiện tại viết đánh giá "ở thật" không?
8. Ưu đãi sau 15/1/2027 có gia hạn không?
