# Nhà 28 · Website đặt lịch xem phòng (bản demo)

Website cho khách đặt lịch xem phòng qua đường dẫn, và trang quản lý cho chủ nhà / quản lý.
Thiết kế, quy trình và quy tắc nghiệp vụ (mã BR-xx, QL-xx, D-xx) nằm trên canvas thiết kế của dự án.

## Trạng thái

| Đợt | Nội dung | Trạng thái |
|---|---|---|
| 1 | Nền tảng: dự án, cơ sở dữ liệu, đăng nhập Google, mã xác nhận qua email cho quản lý, phân quyền | Xong phần code |
| 2 | Phía khách: trang phòng → đăng nhập → chọn giờ → đặt lịch → lịch hẹn của tôi, đổi / huỷ | Xong phần code |
| 3 | Trang quản lý: Việc cần làm, Lịch theo tháng, chi tiết lịch (gọi nhắc, kết quả xem, duyệt, huỷ), đặt giúp, Phòng (trạng thái, đường dẫn, giá, ảnh), Lịch rảnh, Quản trị (nhân sự & quyền, nhật ký) | Xong phần code |
| 4 | Thông báo: email cho khách (mẫu HTML), Telegram cho quản lý, nhắn tin khách ↔ quản lý (web và Telegram) | Xong phần code |
| 5 | Việc tự động: nhả giữ chỗ, nhắc gọi trước 1 giờ, email nhắc lịch, tự ghi vắng mặt, tóm tắt buổi sáng, nhắc thứ Bảy, xoá dữ liệu quá 12 tháng | Xong phần code |

## Quản lý công việc (GitHub Issues)

- **Epic** (nhóm lớn): #1 Phía khách · #2 Phía quản lý · #3 Thông báo · #4 Vận hành & hạ tầng · #5 Lên bản chính thức.
- **User story**: mỗi ticket là một nhu cầu viết theo mẫu “Là … tôi muốn … để …” kèm tiêu chí chấp nhận. Story đã đóng = đã làm xong.
- **Backlog**: các story đang mở (nhãn `backlog`), xếp theo nhãn `ưu tiên: cao / trung bình / thấp`. Làm theo thứ tự: epic #5 trước.

## Công nghệ

- **Next.js 14** (App Router, TypeScript) — chạy trên Vercel.
- **Supabase** — cơ sở dữ liệu PostgreSQL và đăng nhập Google.
- **Resend** — gửi email (mã xác nhận, lịch hẹn). Không có khoá thì email chỉ in ra dòng lệnh.

## Cách bảo mật đăng nhập quản lý (QL-02, QL-30 – QL-32)

1. Đăng nhập Google trên trang của Google. Website chỉ nhận tài khoản có email đã được Google xác minh,
   và email đó phải có trong bảng `staff` (chủ nhà cấp quyền).
2. Hệ thống gửi mã 6 số tới chính email đó: hết hạn sau 10 phút, sai 5 lần khoá 15 phút, gửi lại tối đa 3 lần / giờ.
   Mã chỉ lưu dạng băm (HMAC-SHA256).
3. Nhập đúng thì tạo phiên đăng nhập: "Ghi nhớ thiết bị" 30 ngày, không ghi nhớ 12 giờ; không dùng 7 ngày thì tự
   đăng xuất. Cơ sở dữ liệu chỉ lưu bản băm của mã phiên. Thu hồi quyền hoặc tắt nhân sự có hiệu lực ngay.

Mọi bảng bật Row Level Security và không có policy: trình duyệt không đọc / ghi trực tiếp được. Mọi truy cập đi qua
máy chủ của website bằng khoá service role, sau khi đã kiểm tra đăng nhập và quyền (`lib/auth`).

## Cài đặt (lần đầu)

1. **Supabase:** tạo project (chọn vùng Singapore) → **SQL Editor** → mở file `supabase/setup-all.sql`, sửa email ở dòng
   cuối thành Gmail của chủ nhà, dán toàn bộ vào rồi bấm **Run**. File này tạo cơ sở dữ liệu, 2 phòng mẫu kèm lịch rảnh
   7 ngày tới và tài khoản chủ nhà. (Người phát triển: file được ghép bằng `scripts/build-setup.sh`.)
2. **Google Cloud:** tạo OAuth client (loại Web application). Authorized redirect URI:
   `https://<project>.supabase.co/auth/v1/callback`. Dán Client ID / Secret vào Supabase → Authentication →
   Providers → Google.
3. **Supabase → Authentication → URL Configuration:** Site URL = địa chỉ website; thêm Redirect URL
   `http://localhost:3000/auth/callback` và `https://<ten-mien-demo>/auth/callback`.
4. Sao chép `.env.example` thành `.env.local` và điền giá trị. Tạo `STAFF_CODE_SECRET` bằng
   `openssl rand -base64 48`.
5. `npm install`. (Cần thêm chủ nhà khác thì dùng `npm run seed:owner -- email@gmail.com "Tên"`.)
6. `npm run dev` rồi mở http://localhost:3000/p/phong-302 (phía khách) hoặc http://localhost:3000/quan-ly (quản lý).

## Nâng cấp lên đợt 3–5 (dự án đã cài trước đây)

1. Supabase → **SQL Editor** → **New query** → dán toàn bộ `supabase/nang-cap.sql` → **Run**. Chạy lại nhiều lần không sao.
2. Mở `/kiem-tra`: dòng "Nâng cấp cơ sở dữ liệu" phải ✓.

### Telegram (không bắt buộc)
1. Trên Telegram, nhắn **@BotFather** → `/newbot` → đặt tên → nhận **token** và **tên bot**.
2. Vercel → Settings → Environment Variables, thêm: `TELEGRAM_BOT_TOKEN` (Secret), `TELEGRAM_BOT_USERNAME` (tên bot, không có @),
   `TELEGRAM_WEBHOOK_SECRET` (chuỗi ngẫu nhiên, Secret). **Redeploy**.
3. Trang quản lý → Khác → **Cài đặt** → **Kết nối bot với website** (bấm một lần).
4. Mỗi người: Khác → **Kết nối Telegram** → bấm **Start** trong Telegram. Muốn trả lời khách: giữ tin nhắn của khách → Reply.

### Việc tự động
1. Vercel → thêm biến `CRON_SECRET` (chuỗi ngẫu nhiên, Secret) → **Redeploy**. Vercel miễn phí tự chạy 1 lần/ngày lúc 08:00.
2. Để chạy mỗi 5 phút (nhắc gọi đúng giờ), vào Supabase → SQL Editor, thay `<CRON_SECRET>` rồi chạy:
   ```sql
   create extension if not exists pg_cron;
   create extension if not exists pg_net;
   select cron.schedule('nha28-tick', '*/5 * * * *',
     $$ select net.http_get(url := 'https://quanly-nha28.vercel.app/api/cron/tick?key=<CRON_SECRET>') $$);
   ```
   Kiểm tra ở Khác → Cài đặt → "Lần chạy gần nhất". Tắt: `select cron.unschedule('nha28-tick');`

## Trang quản lý (đợt 3)

| Đường dẫn | Màn hình |
|---|---|
| `/quan-ly` | Việc cần làm: cần ghi kết quả, cần chủ nhà xác nhận, cần gọi nhắc, sắp tới (gần → xa) |
| `/quan-ly/lich` | Lịch theo tháng, lọc theo phòng; bấm ngày xem danh sách |
| `/quan-ly/lich-hen/[id]` | Chi tiết lịch: gọi / Zalo / nhắn tin, ghi cuộc gọi, ghi kết quả xem, duyệt, huỷ |
| `/quan-ly/dat-giup` | Đặt lịch giúp khách theo SĐT |
| `/quan-ly/phong` … | Danh sách phòng, chi tiết (đường dẫn, trạng thái), sửa giá & ảnh, lịch rảnh |
| `/quan-ly/tin-nhan` | Tin nhắn của khách |
| `/quan-ly/quan-tri` | Chỉ chủ nhà: khách hàng, nguồn khách, tòa nhà & trang chủ, nhân sự & quyền, nhật ký, cài đặt |

Quyền: chủ nhà làm được mọi việc. Quản lý chỉ thấy phòng được giao; đặt giúp / huỷ, sửa lịch rảnh, đổi trạng thái phòng
(đánh dấu đã thuê) là các quyền chủ nhà bật riêng cho từng người, mọi thao tác ghi vào nhật ký.

## Phía khách (đợt 2)

| Đường dẫn | Màn hình |
|---|---|
| `/` | Trang chủ: ảnh tòa nhà, giá từ, chọn loại phòng, không gian, tiện ích, vị trí |
| `/p/<mã-phòng>` | Trang phòng: ảnh, tiện ích, chi phí, nút “Chọn giờ xem”; đường dẫn tắt thì báo “Đường dẫn đã tắt” |
| `/dang-nhap`, `/tai-khoan` | Đăng nhập bằng Telegram (chính) hoặc Google, nhập họ tên + số điện thoại liên hệ |
| `/p/<mã-phòng>/chon-gio` | Xem ngày & giờ trống, không cần đăng nhập; bấm giờ là giữ chỗ 15 phút (chưa đăng nhập thì đăng nhập xong tự giữ đúng giờ đó); `?doi=<id>` để đổi lịch |
| `/dat-lich/<id>` | Xem lại, đếm ngược giữ chỗ, nhập thông tin, “Đặt lịch” |
| `/dat-lich/<id>/thanh-cong` | Kết quả theo trạng thái: đang chờ chủ nhà xác nhận, hoặc đã đặt lịch (báo khách qua Telegram hoặc email) |
| `/lich-hen`, `/lich-hen/<id>` | Lịch hẹn của tôi, chi tiết, đổi lịch, huỷ kèm lý do |

Gửi đường dẫn khách nào qua Zalo, Messenger, Facebook, Telegram cũng hiện ảnh, tiêu đề và mô tả (`lib/share.ts`).
Trang lịch hẹn dùng thẻ chung, không lộ tên khách, phòng hay giờ hẹn.

Các thao tác giữ chỗ / chốt / đổi / huỷ là hàm trong cơ sở dữ liệu (`supabase/migrations/…_booking_functions.sql`),
chạy trọn gói nên không bị đặt trùng hay mất lịch cũ khi nhiều người bấm cùng lúc.

## Tốc độ

- Hàm máy chủ chạy ở Seoul (`vercel.json` → `icn1`), cạnh cơ sở dữ liệu Supabase, nên mỗi truy vấn chỉ mất vài mili-giây thay vì ~200 ms đi Mỹ.
- Trong một lượt tải trang, thông tin đăng nhập và phòng chỉ đọc một lần (`cache()`), các truy vấn độc lập chạy song song.
- Email và Telegram gửi sau khi đã trả trang (`waitUntil`), người dùng không phải chờ.
- Có khung chờ (skeleton) khi chuyển trang và nút hiện "Đang xử lý…" để tránh bấm hai lần.

## Kiểm thử

- `npm test` — logic đăng nhập, phiên, phân quyền.
- `npm run test:db` — chạy migration trên Postgres tạm thời và kiểm thử: chống đặt trùng (BR-06), giữ chỗ 15 phút (BR-09),
  khung 4 giờ – 7 ngày (BR-10, BR-11), chốt lịch (BR-15, BR-17), đổi lịch (BR-20, BR-24), huỷ muộn (BR-23),
  khách từng vắng mặt (BR-26), tối đa 2 lịch (BR-12), một lịch mỗi phòng (BR-39), RLS trên mọi bảng, dữ liệu mẫu.
- `npm run typecheck`, `npm run build`.

## Cấu trúc

```
app/                 trang và route (khách: /p/..., quản lý: /quan-ly/...)
lib/auth/            đăng nhập quản lý, phiên, phân quyền (logic thuần, có kiểm thử)
lib/share.ts         thẻ xem trước khi gửi đường dẫn; ảnh xem trước chọn riêng cho từng phòng
lib/home.ts          ảnh đầu trang chủ, gom phòng theo loại
public/toa-nha/      ảnh tòa nhà dùng ở đầu trang chủ
lib/repo/            truy cập dữ liệu Supabase
lib/notify/          gửi email (mô-đun riêng để đổi kênh, D-06)
supabase/migrations/ cấu trúc cơ sở dữ liệu
supabase/tests/      kiểm thử ràng buộc cơ sở dữ liệu
tests/               kiểm thử logic
```
