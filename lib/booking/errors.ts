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
};

export function bookingErrorCode(message: string | undefined | null): string {
  const m = /([A-Z_]{6,})/.exec(message ?? '');
  return m && MESSAGES[m[1]] ? m[1] : 'UNKNOWN';
}

export function bookingErrorMessage(code: string): string {
  return MESSAGES[code] ?? 'Có lỗi xảy ra. Vui lòng thử lại.';
}
