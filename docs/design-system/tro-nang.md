# Trợ năng (WCAG 2.2 mức AA)

| Yêu cầu | Cách làm |
|---|---|
| Tương phản | Chữ thường ≥ 4,5:1; chữ lớn, icon, viền ô nhập ≥ 3:1; cả sáng và tối |
| Bàn phím | Mọi thao tác dùng được bằng Tab / Enter / Space / Esc / mũi tên; thứ tự focus theo thứ tự đọc |
| Focus | Viền focus 3px rõ (`:focus-visible`), không bị thanh dính che (2.4.11) |
| Ảnh | `alt` từ mô tả ảnh; ảnh trang trí `alt=""` |
| Thư viện ảnh | Nút trước/sau có nhãn; xem toàn màn hình giữ focus, Esc đóng, trả focus |
| Lịch | Dải ngày là `radiogroup`; đọc "Thứ 6, 19 tháng 12, 4 giờ trống"; giờ kín `aria-disabled` |
| Sheet / hộp thoại | `role="dialog"`, `aria-modal`, `aria-labelledby` |
| Thông báo | Toast `role="status"`; lỗi `role="alert"`; đồng hồ giữ chỗ đọc mỗi phút (`aria-live="polite"`) |
| Form | Nhãn thật cho mọi ô; lỗi gắn `aria-describedby`; focus tới lỗi đầu tiên |
| Chuyển động | Tôn trọng `prefers-reduced-motion` |
| Ngôn ngữ | `<html lang="vi">` |
| Phóng to | 200% không mất nội dung; không khoá zoom |
| Thao tác kéo/vuốt | Luôn có nút thay thế (2.5.7) |
| Vùng chạm | ≥ 24×24px theo 2.5.8, nội bộ dùng ≥ 44×44px |

## Kiểm thử

- `python kiem-tra.py` trong thư mục này: tương phản mọi cặp màu, sáng và tối.
- axe tự động trong Playwright cho 3 luồng: xem phòng, đặt lịch, huỷ lịch. Không có lỗi serious/critical.
- Lighthouse Accessibility ≥ 95.
- Kiểm thử tay VoiceOver (iPhone) và TalkBack (Android) trước mỗi đợt phát hành.
