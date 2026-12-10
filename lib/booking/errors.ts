/** Mã lỗi từ các hàm đặt lịch trong cơ sở dữ liệu → câu thông báo cho khách. */
const MESSAGES: Record<string, string> = {
  SLOT_TAKEN: 'Giờ này vừa có người chọn. Vui lòng chọn giờ khác.',
  SLOT_NOT_FOUND: 'Không tìm thấy khung giờ này. Vui lòng chọn lại.',
  SLOT_OUT_OF_WINDOW: 'Chỉ đặt được giờ cách hiện tại ít nhất 4 giờ và trong vòng 7 ngày.',
  ROOM_UNAVAILABLE: 'Phòng này hiện không nhận lịch xem.',
  ALREADY_BOOKED_ROOM: 'Bạn đã có lịch xem phòng này. Hãy dùng “Đổi lịch” nếu muốn đổi giờ.',
  CUSTOMER_ACTIVE_LIMIT: 'Bạn đã có 2 lịch đang chờ. Huỷ bớt một lịch hoặc chờ lịch cũ diễn ra rồi đặt tiếp.',
  HOLD_EXPIRED: 'Đã quá 15 phút giữ chỗ nên giờ này được nhả cho người khác. Vui lòng chọn lại giờ.',
  BOOKING_NOT_FOUND: 'Không tìm thấy lịch hẹn.',
  NAME_REQUIRED: 'Vui lòng nhập họ tên.',
  PHONE_INVALID: 'Số điện thoại chưa đúng (ví dụ 0912345678).',
  NOT_RESCHEDULABLE: 'Lịch này không đổi được nữa.',
  TOO_LATE: 'Chỉ đổi lịch được trước giờ xem ít nhất 2 giờ.',
  RESCHEDULE_LIMIT: 'Mỗi lịch chỉ đổi được tối đa 2 lần.',
  SAME_SLOT: 'Bạn đang chọn đúng giờ hiện tại.',
  NOT_CANCELLABLE: 'Lịch này không huỷ được nữa.',
  NOT_ACTIVE: 'Lịch này không còn hiệu lực.',
  TOO_EARLY: 'Chưa tới giờ xem nên chưa ghi kết quả được.',
  BAD_INPUT: 'Dữ liệu chưa hợp lệ.',
  HELD_UNTIL_REQUIRED: 'Chọn ngày giữ phòng đến.',
  ROOM_NOT_FOUND: 'Không tìm thấy phòng.',
  SLOT_HAS_BOOKING: 'Giờ này đang có lịch hẹn, huỷ lịch trước rồi mới gỡ được.',
  FORBIDDEN: 'Bạn không có quyền làm việc này.',
  TELEGRAM_NOT_CONFIGURED: 'Chưa cài bot Telegram (thiếu TELEGRAM_BOT_TOKEN, TELEGRAM_BOT_USERNAME hoặc TELEGRAM_WEBHOOK_SECRET trên Vercel).',
  TELEGRAM_FAILED: 'Telegram từ chối yêu cầu. Kiểm tra lại TELEGRAM_BOT_TOKEN.',
  NO_ROOM_SELECTED: 'Chọn ít nhất một phòng (bạn cần quyền sửa lịch rảnh của phòng đó).',
  NOTHING_TO_COPY: '7 ngày tới chưa có giờ nào để chép. Dùng “Mở theo mẫu giờ” bên dưới.',
  PICK_DAYS_TIMES: 'Chọn ít nhất một thứ trong tuần và một giờ.',
  SLOT_TIME_RANGE: 'Giờ bắt đầu phải trong khoảng 09:00–19:00 (buổi xem kết thúc trước 20:00).',
  ROOM_HELD: 'Phòng đang được giữ cho khách khác trong ngày này. Vui lòng chọn ngày sau thời gian giữ.',
  HELD_UNTIL_PAST: 'Ngày giữ phòng phải từ hôm nay trở đi.',
  HELD_UNTIL_INVALID: 'Ngày giữ phòng chưa đúng định dạng dd/mm/yyyy.',
  ROOM_DELETE_CONFIRM: 'Gõ đúng tên phòng để xác nhận xoá.',
  ROOM_HAS_UPCOMING: 'Phòng còn lịch hẹn sắp tới. Huỷ các lịch đó trước rồi mới xoá được.',
  ROOM_DELETE_FAILED: 'Không xoá được phòng. Thử lại sau.',
  ROOM_NAME_REQUIRED: 'Nhập tên phòng mới, ví dụ “Phòng 102”.',
  ROOM_NAME_TAKEN: 'Đã có phòng trùng tên này. Chọn tên khác.',
  ROOM_COPY_FAILED: 'Không nhân bản được phòng. Thử lại sau.',
  MAP_URL_INVALID: 'Link Google Maps chưa đúng. Trên Google Maps bấm Chia sẻ → Sao chép đường liên kết rồi dán vào.',
  ZALO_INVALID: 'Zalo: nhập số điện thoại 10 số (ví dụ 0901234567) hoặc link zalo.me/…',
  PHOTO_INVALID: 'Không tải được ảnh. Chỉ nhận JPG, PNG, WebP, tối đa 10 MB mỗi ảnh.',
  UPGRADE_REQUIRED: 'Cơ sở dữ liệu chưa được nâng cấp. Chủ nhà cần chạy file SQL nâng cấp (xem README).',
};

export function bookingErrorCode(message: string | undefined | null): string {
  const m = /([A-Z_]{6,})/.exec(message ?? '');
  return m && MESSAGES[m[1]] ? m[1] : 'UNKNOWN';
}

export function bookingErrorMessage(code: string): string {
  return MESSAGES[code] ?? 'Có lỗi xảy ra. Vui lòng thử lại.';
}
