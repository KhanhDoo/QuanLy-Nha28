# Bàn giao cho phiên làm việc mới — Nhà 28

Đọc file này trước khi làm tiếp. Cập nhật: 07/12/2026.

## Dự án
- Website đặt lịch xem phòng "Nhà 28": Next.js 14 (App Router, server actions) + Supabase + Vercel.
- Trang chạy thật: https://quanly-nha28.vercel.app (Vercel region icn1).
- Repo `KhanhDoo/QuanLy-Nha28`, nhánh làm việc `claude/lucid-planck-oe0oca` (push lên là Vercel tự deploy production).
- Supabase project `virhbmgimxukrqsrkxac`. Management API (`api.supabase.com/v1/projects/<id>/database/query`, `/config/auth`) và Vercel API (team `team_Efji51AVd802zvldqp9jxSt5`) dùng được qua network secrets của môi trường — không cần dán khoá.
- Ngôn ngữ trò chuyện: tiếng Việt, giữ tiếng Anh cho từ chuyên môn. Ngày giờ luôn dd/mm/yyyy, giờ Việt Nam.

## Cách làm việc đã thống nhất
- Không bao giờ yêu cầu chủ nhà dán secret vào chat (token, mật khẩu, Twilio…) — họ tự nhập ở Vercel/Supabase.
- Xoá dữ liệu thật cần chủ nhà đồng ý. Chỉ push nhánh trên, không tạo PR nếu không được yêu cầu.
- Mỗi thay đổi: `npm run typecheck`, `npm test` (vitest), `npm run build`, khi đụng SQL thì `bash scripts/test-db.sh`; commit → push → chờ Vercel READY.
- Giao diện: kiểm tra bằng Playwright (Chromium cài sẵn). Trang quản lý cần đăng nhập bằng mã email nên thường dựng trang mock tạm (rồi xoá) để chụp.

## Cấu trúc chính
- Khách: `app/p/[slug]` (trang phòng, Open Graph + ảnh chia sẻ `anh-chia-se`), `chon-gio`, `dat-lich/[id]`, `lich-hen`, `tai-khoan`, `dang-nhap` (Telegram chính; SMS ẩn tới khi đặt `SMS_LOGIN_ENABLED=1`; Google phụ).
- Quản lý: `app/quan-ly/(app)/` — Việc cần làm (tab Hôm nay/Sắp tới), Lịch (+ `lich/mo-lich` mở lịch rảnh nhiều phòng), Phòng, Tin nhắn, Khác; Quản trị: nhân sự (vai trò Quản lý / Đồng chủ nhà), Khách hàng (`quan-tri/khach-hang`), nhật ký, cài đặt.
- Server actions quản lý: `app/quan-ly/(app)/actions.ts`. Đăng nhập quản lý: `lib/auth/staff-login.ts` (mã 6 số qua Gmail SMTP, khoá 15 phút sau 5 lần sai, tối đa 3 mã CHƯA DÙNG/giờ).
- Thông báo: `lib/notify/*` (email Gmail→Resend, Telegram bot @nha28_datlich_bot cho quản lý và khách). Cron: pg_cron gọi `/api/cron/tick` mỗi 5 phút.
- Migration: `supabase/migrations/` (đã chạy trên prod tới **schema_version 10**). Gộp: `scripts/build-setup.sh` → `supabase/setup-all.sql`, `nang-cap.sql`.

## Quy tắc nghiệp vụ quan trọng
- Giữ chỗ 15 phút; đặt được 4 giờ – 7 ngày tới; giờ bắt đầu 09:00–19:00, mỗi buổi 60 phút; đổi/huỷ trước 2 giờ.
- Khách từng vắng mặt: lịch cần chủ nhà xác nhận trong 2 giờ làm việc (08:00–21:00), quá hạn tự huỷ (BR-26).
- Phòng "đang giữ": lịch trong thời gian giữ chuyển tạm hoãn, hết giữ thì khôi phục. Đã thuê/đang sửa: huỷ lịch + danh sách cần báo khách.
- SĐT khách đăng nhập Telegram là "đã xác minh", không sửa được; Google thì SĐT tự nhập ("chưa xác minh").

## Việc còn mở / gợi ý tiếp theo
- Chủ nhà: mở lịch rảnh 14 ngày (Lịch → Mở lịch rảnh); thêm link Google Maps cho từng phòng; ảnh/thông tin thật; nâng quản lý thứ hai thành Đồng chủ nhà nếu cần.
- Thử đăng nhập Telegram bằng điện thoại thật (luồng bot share contact chưa được thử end-to-end bằng tài khoản thật).
- Messenger preview: dùng Facebook Sharing Debugger "Scrape Again" cho link cũ.
- Sau này: Zalo OA/ZNS hoặc Twilio trả phí cho SMS; tên miền riêng; staging + Sentry + CI; kịch bản UAT; báo cáo dự án.
- Nhắc gia hạn token Supabase/Vercel 26–28/12 (đã có lịch nhắc).
