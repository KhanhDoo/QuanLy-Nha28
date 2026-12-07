import { describe, expect, it } from 'vitest';
import { mails, tgBooking } from '@/lib/notify/templates';
import { boldFirstLine } from '@/lib/notify/telegram';

const b = { room: 'Phòng 101', when: '11:30, Thứ Hai, 07/12/2026', address: '28 Đường 39, Bình Trưng', url: 'https://x/lich-hen/1' };

describe('tin Telegram gửi khách (tối giản)', () => {
  it('huỷ: chỉ tiêu đề, phòng, giờ', () =>
    expect(mails.cancelledByStaff(b, 'Khách báo huỷ qua điện thoại').tg).toBe('<b>Lịch xem phòng đã bị huỷ</b>\nPhòng 101\n11:30, Thứ Hai, 07/12/2026'));
  it('không lặp tiêu đề, không lý do, không link trong nội dung', () => {
    const t = mails.cancelledByStaff(b, 'Khách báo huỷ qua điện thoại').tg!;
    expect(t).not.toMatch(/Lý do|https?:|Địa chỉ/);
  });
  it('đã đặt lịch: kèm địa chỉ', () => expect(mails.confirmed(b, false).tg).toBe('<b>Đã đặt lịch xem phòng</b>\nPhòng 101\n11:30, Thứ Hai, 07/12/2026\n28 Đường 39, Bình Trưng'));
  it('chờ duyệt: thêm một dòng ghi chú', () => expect(mails.confirmed(b, true, '13:30 07/12/2026').tg).toContain('Chờ chủ nhà xác nhận trước 13:30 07/12/2026.'));
  it('mọi mẫu lịch hẹn đều có bản Telegram', () => {
    for (const m of [mails.rescheduled(b), mails.cancelledByCustomer(b), mails.approvalTimeout(b), mails.approved(b), mails.reminder(b), mails.bookedByStaff(b), mails.held(b, '10/12/2026'), mails.restored(b), mails.newMessage('Phòng 101', 'Chào bạn', b.url)])
      expect(m.tg).toMatch(/^<b>[^<]+<\/b>\n/);
  });
  it('escape ký tự HTML từ dữ liệu người dùng', () => {
    expect(tgBooking('Tiêu đề', { ...b, room: 'Phòng <A&B>' })).toContain('Phòng &lt;A&amp;B&gt;');
    expect(mails.newMessage('P', '<script>x</script>', b.url).tg).toContain('&lt;script&gt;');
  });
});

describe('tin Telegram gửi quản lý', () => {
  it('dòng đầu in đậm, nội dung khách được escape', () => expect(boldFirstLine('🗓 Lịch mới: Phòng 101\nAn <3 · 0901')).toBe('<b>🗓 Lịch mới: Phòng 101</b>\nAn &lt;3 · 0901'));
});
