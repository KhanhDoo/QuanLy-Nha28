# Nhà 28 · Hướng dẫn cho Claude

Website đặt lịch xem phòng "Nhà 28": Next.js 14 (App Router, server actions) + Supabase + Vercel.
Đọc file này trước khi làm. Cách cài đặt và mô tả màn hình cho người đọc ở `README.md`.

## Tài liệu nằm ở đâu

| Cần gì | Mở |
|---|---|
| Yêu cầu từng màn (user story, AC) | `docs/specs/README.md` |
| Màu, chữ, thành phần, token CSS | `docs/design-system/README.md` |
| Mockup HTML đã duyệt | `docs/mockup/` |
| Mẫu bố cục trang chủ (ảnh) | `docs/design-system/mau-trang-chu/` |
| Kịch bản kiểm thử tay | `docs/kiem-thu/` |

Repo chỉ chứa những gì cần để làm website. Giá phòng, quy trình khách, marketing, ảnh đăng bài nằm ở thư mục
`D:\Personal\Nha28` trên máy chủ nhà (nguồn duy nhất cho giá là `thong-tin-goc.md` ở đó). Đừng chép các tài liệu
đó vào repo; cần thì hỏi chủ nhà hoặc đọc qua công cụ thư mục.

## Môi trường

- Trang chạy thật: https://quanly-nha28.vercel.app (Vercel region icn1).
- Nhánh chính `claude/lucid-planck-oe0oca`: push lên là Vercel tự deploy production.
- Supabase project `virhbmgimxukrqsrkxac`. Management API (`api.supabase.com/v1/projects/<id>/database/query`,
  `/config/auth`) và Vercel API (team `team_Efji51AVd802zvldqp9jxSt5`) dùng được qua network secrets của môi trường.
- Ngôn ngữ: tiếng Việt, giữ tiếng Anh cho từ chuyên môn. Ngày giờ dd/mm/yyyy, giờ Việt Nam.

## Cách làm việc

- Không bao giờ yêu cầu chủ nhà dán secret vào chat (token, mật khẩu…): họ tự nhập ở Vercel/Supabase.
- Xoá dữ liệu thật cần chủ nhà đồng ý.
- Mỗi thay đổi: `npm run typecheck`, `npm test` (vitest), `npm run build`; đụng SQL thì `bash scripts/test-db.sh`.
- Giao diện: kiểm tra bằng Playwright. Trang quản lý cần đăng nhập bằng mã email nên thường dựng trang mock tạm
  (rồi xoá) để chụp.
- Làm theo story: ghi mã AC (`AC-PHONG-03.2`) ở đầu tên test; cập nhật trạng thái story khi xong.
- Giao diện mới dùng token và thành phần trong `docs/design-system/`, không tự đặt màu hay cỡ chữ.

## Cấu trúc code

- Khách: `app/p/[slug]` (trang phòng, Open Graph, ảnh chia sẻ), `chon-gio`, `dat-lich/[id]`, `lich-hen`, `tai-khoan`,
  `dang-nhap` (Telegram chính; SMS ẩn tới khi đặt `SMS_LOGIN_ENABLED=1`; Google phụ).
- Trang chủ: `app/home-view.tsx`, `lib/home.ts`. `heroPhotos()` chọn ảnh đầu trang: mặt đứng và hành lang trong
  `public/toa-nha/`, sân thượng lấy từ ảnh tòa nhà có nhãn "Sân thượng". Chủ nhà đặt ảnh bìa mới thì dùng ảnh đó.
- Thẻ xem trước đường dẫn: `lib/share.ts` (`shareTags`), ảnh JPEG 1200×630 tạo ở `lib/share-image.tsx` bằng sharp.
  Trang khách mới phải dùng `...shareTags(...)` trong metadata, `tests/share.test.ts` sẽ báo nếu thiếu. `PICKED` giữ ảnh
  xem trước chọn cố định cho trang chủ, 101, 201, 301; đổi ảnh bìa trong trang quản lý không đổi các ảnh này.
- Quản lý: `app/quan-ly/(app)/`: Việc cần làm, Lịch (+ `lich/mo-lich`), Phòng, Tin nhắn, Khác; Quản trị: nhân sự
  (Quản lý / Đồng chủ nhà), Khách hàng, nhật ký, cài đặt. Server actions: `app/quan-ly/(app)/actions.ts`.
- Đăng nhập quản lý: `lib/auth/staff-login.ts` (mã 6 số qua Gmail SMTP, khoá 15 phút sau 5 lần sai, tối đa 3 mã chưa dùng/giờ).
- Thông báo: `lib/notify/*` (email Gmail→Resend, Telegram bot @nha28_datlich_bot). Lịch trình tự động:
  - pg_cron `nha28-tick` gọi `/api/cron/tick` mỗi 5 phút (việc chính); Vercel Cron gọi thêm 08:00 hằng ngày làm dự phòng.
    Tick chạy lặp không gửi trùng; bước nào lỗi thì ghi vào `errors` trong `last_cron_result` và trả HTTP 500.
  - Tác vụ Claude "Kiểm tra Nhà 28 mỗi sáng" (07:43) chỉ đọc và báo cáo; cần token Supabase/Vercel 30 ngày trong
    Network secrets của môi trường QuanLy-Nha28. Đổi đường dẫn, bảng hay slug mà lượt kiểm tra dùng thì sửa cả prompt của nó.
- Migration: `supabase/migrations/` (prod đã chạy tới schema_version 13). Gộp: `scripts/build-setup.sh` →
  `supabase/setup-all.sql`, `nang-cap.sql`.

## Quy tắc nghiệp vụ quan trọng

- Giữ chỗ 15 phút; đặt được 4 giờ – 7 ngày tới; giờ bắt đầu 09:00–19:00, mỗi buổi 60 phút; đổi/huỷ trước 2 giờ.
- Khách từng vắng mặt: lịch cần chủ nhà xác nhận trong 2 giờ làm việc (08:00–21:00), quá hạn tự huỷ (BR-26).
- Phòng "đang giữ": lịch trong thời gian giữ chuyển tạm hoãn, hết giữ thì khôi phục. Đã thuê/đang sửa: huỷ lịch +
  danh sách cần báo khách.
- SĐT khách đăng nhập Telegram là "đã xác minh", không sửa được; Google thì SĐT tự nhập ("chưa xác minh").

## Chủ nhà đã chốt (đừng làm lại)

- Trang chủ: phòng gom theo 2 loại (tách bếp, bếp trong phòng), không tách 4 thẻ. Đầu trang chỉ dùng ảnh tòa nhà,
  không dùng ảnh trong phòng.
- Đã bỏ: khối ước tính chi phí, ô "Số người đi xem", nút "Thêm vào lịch" và "Chia sẻ" ở màn đặt xong, mục "Điều gì xảy ra
  tiếp theo", trang "Khách quan tâm" (bảng `interested_customers` còn dữ liệu cũ, không xoá),
  nút trái tim và mục "Phòng đã lưu" (bảng `customer_favorites` còn dữ liệu cũ, không xoá).

## Việc còn mở

- Ảnh: 101, 201, 301 đang dùng chung một bộ 12 ảnh, cần ảnh chụp riêng từng phòng; chưa có ảnh trọn mặt tiền tòa nhà.

- Chủ nhà: mở lịch rảnh 14 ngày; thêm link Google Maps cho từng phòng; ảnh/thông tin thật.
- Thử đăng nhập Telegram bằng điện thoại thật (luồng share contact chưa thử end-to-end).
- Sau này: Zalo OA/ZNS hoặc SMS trả phí; tên miền riêng; Sentry.

## Kiểm tra tự động và bản thử

- GitHub Actions `.github/workflows/kiem-tra.yml` chạy typecheck và test trên mỗi PR. PR đỏ thì sửa trước khi merge.
- Mỗi PR có bản thử (Vercel Preview), link nằm trong bình luận của Vercel trên PR. Xem bản thử trước khi merge vào nhánh chính.
