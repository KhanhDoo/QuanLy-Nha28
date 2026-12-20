# Mobile-first và responsive

## Điểm ngắt

| Tên | Rộng | Bố cục |
|---|---|---|
| Điện thoại | < 744px | Một cột, ảnh trượt, thanh dưới cố định |
| Tablet | 744–1127px | Một cột rộng, lưới ảnh 1+2, thanh dưới |
| Máy tính | ≥ 1128px | Hai cột, lưới ảnh 5 ô, thẻ đặt lịch dính |
| Rộng | ≥ 1440px | Như máy tính, nội dung tối đa 1120px giữa màn |

Thiết kế cho **390px** trước; kiểm tra 360px (Android phổ biến) và 320px (không vỡ bố cục).

## Chạm và bàn phím ảo

- Vùng chạm ≥ 44×44px, hai vùng cách nhau ≥ 8px.
- Hành động chính nằm nửa dưới màn hình, không đặt ở góc trên.
- `env(safe-area-inset-*)` cho thanh dưới và sheet.
- SĐT `inputmode="tel" autocomplete="tel"`; OTP `inputmode="numeric" autocomplete="one-time-code"`; họ tên `autocomplete="name"`.

## Trình duyệt trong app mạng xã hội

Phần lớn khách mở link trong Threads, Facebook, Messenger, Zalo. Bắt buộc kiểm thử trong các app này trên iOS và Android:
- Đăng nhập Google thường bị chặn: ưu tiên Telegram/SMS, có hướng dẫn "Mở bằng trình duyệt" (US-DATLICH-03).
- Không dựa vào popup, `window.open`, hay cookie bên thứ ba.

## Quản lý

PWA cơ bản: thêm vào màn hình chính, icon, `theme-color`, mở thẳng tab Hôm nay.
