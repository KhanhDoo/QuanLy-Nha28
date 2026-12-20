# Nhà 28 · Hệ thống thiết kế

> Phiên bản 2.0, 18/12/2026. Dùng cho mọi trang của website, phía khách và quản lý.
> Nhận diện lấy từ chính tòa nhà: bê tông xám và **vàng ban công**. Không dùng logo, font, mã màu, hình hay câu chữ của Airbnb.

## File chạy được

| File | Dùng để |
|---|---|
| [tokens.css](tokens.css) | **Nguồn duy nhất** cho màu, chữ, khoảng cách, bo góc |
| [thanh-phan.css](thanh-phan.css) | Thành phần nền: nút, chip, nhãn, ô nhập, thẻ phòng, chi phí, giờ xem, thanh dưới |
| [xem-thu.html](xem-thu.html) | Mở bằng trình duyệt để xem mọi thành phần, có nút đổi sáng/tối |
| [kiem-tra.py](kiem-tra.py) | Kiểm tra tương phản, token sai tên, màu và cỡ chữ ghi riêng |

## Tài liệu

| File | Nội dung |
|---|---|
| [nguyen-tac.md](nguyen-tac.md) | Nguyên tắc thiết kế |
| [mau.md](mau.md) | Vai trò từng màu, chế độ tối |
| [chu.md](chu.md) | Font, thang chữ, cách viết giá |
| [icon.md](icon.md) | Bộ icon, cỡ, danh mục icon tiện ích |
| [khoang-cach-bo-goc.md](khoang-cach-bo-goc.md) | Lưới 4px, lề, bo góc, bóng |
| [thanh-phan.md](thanh-phan.md) | Thành phần dùng chung và trạng thái |
| [responsive.md](responsive.md) | Mobile-first, điểm ngắt, vùng chạm, trình duyệt trong app |
| [tro-nang.md](tro-nang.md) | Trợ năng WCAG 2.2 AA |

## Cách thay đổi

1. Sửa `tokens.css` hoặc `thanh-phan.css` trước, tài liệu sau.
2. Chạy `python kiem-tra.py`, phải ra `Đạt`.
3. Mở `xem-thu.html`, xem ở 360px và máy tính, cả sáng và tối.
4. Chép `tokens.css` sang `app/tokens.css` của repo website `QuanLy-Nha28`. Không sửa thẳng ở repo.
5. Ghi một dòng vào bảng dưới.

Cần giá trị chưa có token thì dùng token gần nhất. Chỉ thêm token mới khi có từ 3 chỗ cùng cần.

| Phiên bản | Ngày | Thay đổi |
|---|---|---|
| 2.0 | 18/12/2026 | Nút chính từ hồng `#e31c5f` sang vàng `#f6c21c`; tách token và thành phần thành file CSS; sửa 5 màu chưa đủ tương phản; dòng chữ cao hơn cho dấu tiếng Việt; bỏ `--radius-md`, `--radius-xl` từ 14 lên 16 |
| 1.0 | 17/12/2026 | Bản đầu |

Đưa lên website: [US-CHUNG-06](../specs/12-chung/US-CHUNG-06-ap-dung-design-system.md). Danh sách user story: [../specs/README.md](../specs/README.md).
