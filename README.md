# Nhà 28 · Website đặt lịch xem phòng (bản demo)

Website cho khách đặt lịch xem phòng qua đường dẫn, và trang quản lý cho chủ nhà / quản lý.
Thiết kế, quy trình và quy tắc nghiệp vụ (mã BR-xx, QL-xx, D-xx) nằm trên canvas thiết kế của dự án.

## Trạng thái

| Đợt | Nội dung | Trạng thái |
|---|---|---|
| 1 | Nền tảng: dự án, cơ sở dữ liệu, đăng nhập Google, mã xác nhận qua email cho quản lý, phân quyền | Xong phần code |
| 2 | Phía khách: trang phòng → đăng nhập → chọn giờ → đặt lịch → lịch hẹn của tôi, đổi / huỷ | Xong phần code |
| 3 | Trang quản lý: Lịch theo tháng, Việc cần làm, Phòng, Lịch rảnh, Khách, Quản trị | Chưa |
| 4 | Thông báo: email cho khách, Telegram cho quản lý, nhắn tin web ↔ Telegram | Chưa |
| 5 | Việc tự động định kỳ: nhả giờ, cần gọi nhắc, vắng mặt, nhắc thứ Bảy | Chưa |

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

## Phía khách (đợt 2)

| Đường dẫn | Màn hình |
|---|---|
| `/p/<mã-phòng>` | Trang phòng: ảnh, tiện ích, chi phí, nút “Chọn giờ xem”; đường dẫn tắt thì báo “Đường dẫn đã tắt” |
| `/dang-nhap`, `/tai-khoan` | Đăng nhập Google, nhập họ tên + số điện thoại liên hệ |
| `/p/<mã-phòng>/chon-gio` | Chọn ngày & giờ; bấm giờ là giữ chỗ 15 phút; `?doi=<id>` để đổi lịch |
| `/dat-lich/<id>` | Xem lại, đếm ngược giữ chỗ, nhập thông tin, “Đặt lịch” |
| `/dat-lich/<id>/thanh-cong` | Đặt lịch thành công (gửi email xác nhận) |
| `/lich-hen`, `/lich-hen/<id>` | Lịch hẹn của tôi, chi tiết, đổi lịch, huỷ kèm lý do |

Các thao tác giữ chỗ / chốt / đổi / huỷ là hàm trong cơ sở dữ liệu (`supabase/migrations/…_booking_functions.sql`),
chạy trọn gói nên không bị đặt trùng hay mất lịch cũ khi nhiều người bấm cùng lúc.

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
lib/repo/            truy cập dữ liệu Supabase
lib/notify/          gửi email (mô-đun riêng để đổi kênh, D-06)
supabase/migrations/ cấu trúc cơ sở dữ liệu
supabase/tests/      kiểm thử ràng buộc cơ sở dữ liệu
tests/               kiểm thử logic
```
