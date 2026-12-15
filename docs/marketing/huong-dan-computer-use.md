# Hướng dẫn dùng Claude để đăng bài (Computer use và Claude in Chrome)

> Mục tiêu: để Claude điền và đăng tin cho Nhà 28 trên Chợ Tốt, Batdongsan, Google Maps và Quảng cáo Meta, còn anh/chị chỉ xem và duyệt.
> Tên các mục cài đặt có thể khác đôi chút theo phiên bản ứng dụng. Nếu không thấy đúng tên, tìm mục gần giống nhất.

---

## Phần 1: Hiểu đúng 2 công cụ

| | **Computer use** | **Claude in Chrome** |
|---|---|---|
| Là gì | Claude chụp màn hình và điều khiển chuột, bàn phím trên máy tính | Tiện ích trong Chrome, Claude đọc và thao tác trực tiếp trên trang web |
| Dùng cho | Ứng dụng cài trên máy (Finder/File Explorer, Ảnh, Zalo PC…) | **Trang web**: Chợ Tốt, Batdongsan, Facebook, Google Business, Meta Ads |
| Với trình duyệt | Chỉ được **xem**, không được bấm hay gõ | Bấm, gõ, chọn, tải ảnh lên |
| Tốc độ | Chậm hơn (bấm theo vị trí trên màn hình) | Nhanh và chính xác (hiểu cấu trúc trang) |

**Việc đăng tin chủ yếu dùng Claude in Chrome.** Computer use chỉ hỗ trợ khi cần thao tác ngoài trình duyệt, ví dụ mở thư mục ảnh.

---

## Phần 2: Cài đặt một lần (khoảng 15 phút)

### Bước 1: ứng dụng Claude trên máy tính
1. Tải tại **claude.ai/download** (Mac hoặc Windows) và cài đặt.
2. Mở ứng dụng, đăng nhập **đúng tài khoản Claude** đang dùng.
3. Bật **Computer use**: **Settings → System → Computer use** (hoặc **Settings → Capabilities → Computer use**).
4. **Trên Mac:** máy sẽ hỏi quyền. Vào **System Settings → Privacy & Security** và bật cho ứng dụng **Claude** ở:
   - **Accessibility** (Trợ năng)
   - **Screen & System Audio Recording** (Ghi màn hình)

   Bật xong thì thoát hẳn ứng dụng Claude rồi mở lại.
5. **Trên Windows:** nếu Windows hỏi cấp quyền thì bấm **Cho phép**.

### Bước 2: Google Chrome và Claude in Chrome
1. Cài **Google Chrome** nếu chưa có. Brave chặn nhiều thứ nên không nên dùng cho việc này.
2. Trong Chrome, mở **Chrome Web Store** và tìm **"Claude"**, chọn tiện ích của **Anthropic**. Bấm **Thêm vào Chrome**.
3. Bấm biểu tượng 🧩 trên thanh công cụ → **ghim** Claude để luôn hiện.
4. Bấm biểu tượng Claude và **đăng nhập cùng tài khoản** với ứng dụng trên máy tính.
5. Nếu ứng dụng trên máy tính hỏi có kết nối với Chrome không thì chọn **Cho phép**.

### Bước 3: đăng nhập sẵn các trang (Claude không nhập mật khẩu thay anh/chị)
Trong Chrome, đăng nhập vào:
- [ ] chotot.com
- [ ] batdongsan.com.vn
- [ ] facebook.com (tài khoản quản trị Trang Nhà 28)
- [ ] business.google.com (Gmail dùng cho Nhà 28)
- [ ] adsmanager.facebook.com (kiểm tra mở được tài khoản quảng cáo)

### Bước 4: chuẩn bị tài liệu và ảnh trên máy
1. Tạo thư mục, ví dụ `Documents/Nha28/`.
2. Tải về và đặt vào đó:
   - `bai-dang-nen-tang.md`: nội dung từng nền tảng
   - `ke-hoach-meta-google.md`: hồ sơ Google và quảng cáo
3. Ảnh, chia thư mục con:
   ```
   Nha28/Anh/Tach-bep/01.jpg 02.jpg … (ảnh đẹp nhất là 01)
   Nha28/Anh/Bep-trong-phong/01.jpg …
   Nha28/Anh/Toa-nha/01-mat-tien.jpg 02-san-thuong.jpg …
   ```
   Tên file không dấu, không khoảng trắng, để Claude tìm và tải ảnh lên dễ hơn.

---

## Phần 3: Giao việc cho Claude

### Cách mở cuộc trò chuyện đúng chỗ
- Mở **ứng dụng Claude trên máy tính** → **cuộc trò chuyện mới**.
- **Đính kèm** file `.md` liên quan (kéo thả vào ô chat).
- Dán yêu cầu (mẫu ở dưới) rồi gửi.
- Claude sẽ hiện hộp thoại **xin quyền**: dùng Chrome, truy cập trang chotot.com… Đọc kỹ rồi bấm **Cho phép**.
  - Có thể chọn "chỉ lần này" hoặc "luôn cho phép trang này". Nên chọn **hỏi mỗi lần** cho các trang có thanh toán (Meta Ads).

### Nguyên tắc viết yêu cầu
1. **Một nền tảng và một tin mỗi lần.**
2. Nói rõ **dùng Claude in Chrome**.
3. Nói rõ **lấy nội dung từ mục nào trong file**.
4. Nói rõ **thư mục ảnh**.
5. Luôn có câu: **"DỪNG trước khi bấm Đăng / Thanh toán để tôi xem lại."**

### Mẫu yêu cầu

**① Chợ Tốt: tin tách bếp**
```
Dùng Claude in Chrome, mở chotot.com (tôi đã đăng nhập).
Đăng tin "Tin 1: tách bếp" theo đúng mục 3 trong file bai-dang-nen-tang.md đính kèm.
- Danh mục: Bất động sản → Cho thuê → Căn hộ/Chung cư → Căn hộ dịch vụ, mini.
- Địa chỉ: TP.HCM → TP. Thủ Đức → Phường Bình Trưng → Đường 39, số 28.
- Điền đúng tiêu đề, giá 7.500.000, diện tích 25, cọc 7.500.000, nội thất đầy đủ, 1 phòng ngủ, 1 WC.
- Mô tả copy nguyên văn trong file. Không thêm số điện thoại hay link.
- Ảnh: tải lên toàn bộ ảnh trong thư mục Documents/Nha28/Anh/Tach-bep, ảnh 01.jpg làm ảnh đầu.
- Không chọn bất kỳ gói trả phí nào.
DỪNG trước khi bấm "Đăng tin" và chụp màn hình cho tôi xem lại.
```

**② Chợ Tốt: tin bếp trong phòng**: giống ①, đổi thành "Tin 2: bếp trong phòng", giá 6.500.000, thư mục `Bep-trong-phong`.

**③ Batdongsan**
```
Dùng Claude in Chrome, mở batdongsan.com.vn (đã đăng nhập) → Đăng tin → Cho thuê → Căn hộ chung cư mini, dịch vụ.
Đăng "Tin 1: tách bếp" theo mục 2 trong bai-dang-nen-tang.md: điền bảng thông tin, tiêu đề và mô tả nguyên văn.
Chọn gói tin thường (miễn phí). Ô "Hướng ban công": hỏi tôi.
Ảnh trong Documents/Nha28/Anh/Tach-bep.
DỪNG trước khi bấm Đăng hoặc Thanh toán.
```

**④ Hồ sơ Google Maps** (đính kèm `ke-hoach-meta-google.md`)
```
Dùng Claude in Chrome, mở business.google.com (đã đăng nhập Gmail của Nhà 28).
Tạo hồ sơ doanh nghiệp theo PHẦN A, mục A1 trong file ke-hoach-meta-google.md: tên, danh mục, địa chỉ, số điện thoại, trang web có mã utm, giờ mở cửa.
Khi đặt ghim bản đồ, chụp màn hình để tôi kiểm tra vị trí.
Đến bước xác minh thì DỪNG và cho tôi biết Google yêu cầu cách nào.
```
Sau khi Google xác minh xong (vài giờ đến vài ngày), giao tiếp:
```
Mở hồ sơ Google Nhà 28 và hoàn thiện theo mục A3: mô tả, thuộc tính, bài đăng ưu đãi, 4 câu Hỏi & Đáp.
Tải ảnh từ Documents/Nha28/Anh (logo, bìa, bên ngoài, bên trong, tiện ích).
```

**⑤ Quảng cáo Meta** (đính kèm cả 2 file; làm khi đã có Trang Facebook "Nhà 28")
```
Dùng Claude in Chrome, mở adsmanager.facebook.com.
Tạo chiến dịch theo PHẦN B, mục B3 trong ke-hoach-meta-google.md:
- Mục tiêu Lưu lượng truy cập, ngân sách 80.000đ/ngày, chạy 7 ngày.
- Vị trí và đối tượng theo bảng B3. Nếu Meta yêu cầu danh mục "Nhà ở" thì chọn và báo tôi các giới hạn.
- 3 quảng cáo tên gia-dinh, di-lam, cap-doi với nội dung mục 4c trong bai-dang-nen-tang.md. Ảnh trong Documents/Nha28/Anh.
- URL và Tham số URL đúng như trong file.
Để chiến dịch ở trạng thái NHÁP. DỪNG trước khi bấm "Đăng/Publish", chụp màn hình tổng quan cho tôi xem.
```

---

## Phần 4: Trong lúc Claude làm

| Tình huống | Làm gì |
|---|---|
| Hiện hộp thoại xin quyền | Đọc tên ứng dụng hoặc trang, bấm Cho phép nếu đúng việc đang giao |
| Trang đòi đăng nhập, OTP, captcha | Claude dừng: anh/chị tự làm rồi nhắn "tiếp tục" |
| Claude chụp màn hình để xem lại | Kiểm tra **giá, diện tích (m² hay ft²), ảnh đầu, địa chỉ**. Sai thì nhắn sửa cụ thể |
| Trang hỏi thanh toán, đẩy tin, nạp tiền | **Anh/chị tự bấm**. Claude không thực hiện thanh toán |
| Claude làm sai hoặc lạc trang | Nhắn "dừng lại", hoặc bấm nút dừng trong ứng dụng |
| Muốn tự làm tiếp | Cứ thao tác trên Chrome. Báo Claude "tôi đã làm xong bước X" |

**Không rời máy khi Claude đang thao tác trên trang có thanh toán hoặc trên tài khoản Facebook.**

---

## Phần 5: Những việc KHÔNG giao cho Claude
- ❌ Đăng **hàng loạt vào nhiều nhóm Facebook, Threads**: Facebook phát hiện thao tác tự động và có thể khoá tài khoản.
- ❌ Nhập **mật khẩu, mã OTP, số thẻ**.
- ❌ Tự bấm **thanh toán, nạp tiền, mua gói VIP**.
- ✅ Nên giao: các form dài, một lần (Chợ Tốt, Batdongsan, Google Business, thiết lập quảng cáo), và **sửa tin hằng loạt** khi đổi giá hay hạn ưu đãi.

---

## Phần 6: Gặp lỗi thường gặp

| Lỗi | Cách xử lý |
|---|---|
| Claude nói không có công cụ điều khiển máy tính hay trình duyệt | Kiểm tra đang chat trong **ứng dụng Claude trên máy tính**, không phải trên web. Kiểm tra Computer use đã bật, tiện ích Chrome đã đăng nhập. Thoát hẳn ứng dụng rồi mở lại |
| Claude chỉ xem được trình duyệt, không bấm được | Đúng như thiết kế: computer use chỉ được xem trình duyệt. Trong yêu cầu ghi rõ **"dùng Claude in Chrome"** và chắc chắn tiện ích đang bật |
| Không tải ảnh lên được | Đặt ảnh trong thư mục đơn giản, tên không dấu. Hoặc tự kéo ảnh vào trang, rồi để Claude điền phần còn lại |
| Trên Mac, Claude không chụp được màn hình | Bật lại quyền **Screen Recording** cho Claude, rồi khởi động lại ứng dụng |
| Tin bị từ chối | Chụp màn hình lý do, gửi cho Claude để sửa nội dung |

---

## Thứ tự nên làm
1. Chợ Tốt tin 1, kiểm tra kết quả. Đây là bài thử để quen cách làm.
2. Chợ Tốt tin 2, rồi Batdongsan 2 tin.
3. Hồ sơ Google Maps, rồi chờ xác minh.
4. Trang Facebook "Nhà 28", rồi Quảng cáo Meta (nháp → kiểm tra → anh/chị bấm Đăng).
