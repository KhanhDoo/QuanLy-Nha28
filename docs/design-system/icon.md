# Icon

## Phong cách

- Một bộ **nét (outline) 1,5px, lưới 24px, đầu và góc tròn**. Tự vẽ hoặc lấy từ bộ mã nguồn mở (Lucide, Tabler) rồi gom vào `app/components/icons.tsx`. Không dùng icon của Airbnb.
- Màu theo `currentColor` (mặc định `--ink`).
- Biến thể "không có": thêm gạch chéo, màu `--ink-subtle`.

## Cỡ

| Cỡ | Dùng |
|---|---|
| 32 | Tiện ích nổi bật ở trang chủ |
| 24 | Danh sách tiện ích, điểm nổi bật, thanh dưới quản lý |
| 20 | Trong nút |
| 16 | Cạnh chữ nhỏ |

## Trợ năng

- Icon trang trí: `aria-hidden="true"`.
- Nút chỉ có icon: bắt buộc `aria-label` (ví dụ "Lưu phòng 201").
- Vùng bấm của nút icon ≥ 44×44px dù icon chỉ 20px.

## Danh mục icon tiện ích (mã dùng trong dữ liệu)

| Nhóm | Mã | Nhãn | Icon |
|---|---|---|---|
| Phòng | `ban_cong` | Ban công riêng | ban công/lan can |
| | `cua_kinh_lon` | Cửa kính lớn, nhiều nắng | mặt trời + cửa sổ |
| | `may_lanh` | Máy lạnh | bông tuyết |
| | `tu_do_go` | Tủ đồ gỗ | tủ |
| | `giuong` | Giường | giường |
| Bếp | `bep_tach_rieng` | Bếp tách riêng | bếp + vách |
| | `bep_trong_phong` | Bếp trong phòng | bếp |
| | `bep_tu` | Bếp từ | mặt bếp |
| | `bon_rua` | Bồn rửa | vòi nước |
| | `tu_lanh` | Tủ lạnh | tủ lạnh |
| Giặt | `may_giat_rieng` | Máy giặt riêng | máy giặt |
| | `khu_giat_chung` | Khu giặt chung | máy giặt + người |
| An toàn | `camera_24_7` | Camera 24/7 (khu vực chung) | camera |
| | `pccc` | Hệ thống PCCC | bình chữa cháy |
| Tòa nhà | `san_thuong` | Sân thượng | mái + cây |
| | `cho_de_xe` | Chỗ để xe máy | xe máy |
| | `thang_may` | Thang máy | thang máy |
| | `van_tay` | Cửa / bãi xe vân tay | vân tay |
| Kết nối | `wifi` | Wifi | wifi |

## Icon giao diện khác

Người (sức chứa), trẻ em, thú cưng, giờ giấc, diện tích, tiền, lịch, đồng hồ, bản đồ, ghim, siêu thị, trung tâm thương mại, bệnh viện, trường học, xe buýt/metro, tim, chia sẻ, sao, khiên (an toàn), tin nhắn, điện thoại, mũi tên, đóng, trước/sau.

## Hiệu năng

Gom thành một sprite SVG nội tuyến, tổng ≤ 15 KB nén.
