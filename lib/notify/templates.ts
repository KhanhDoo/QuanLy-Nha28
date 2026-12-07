/** Mẫu email gửi khách (đợt 4). Mỗi mẫu có bản chữ thường và bản HTML đơn giản, đọc tốt trên điện thoại. */
export interface Mail { subject: string; text: string; html: string; /** Bản Telegram rút gọn (HTML của Telegram). */ tg?: string }

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function layout(opts: { title: string; lines: [string, string][]; intro: string; cta?: { label: string; url: string }; links?: { label: string; url: string }[]; foot?: string }): string {
  const rows = opts.lines.map(([k, v]) =>
    `<tr><td style="padding:6px 0;color:#5f636b;width:110px;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;font-weight:600">${esc(v)}</td></tr>`).join('');
  return `<!doctype html><html lang="vi"><body style="margin:0;background:#f6f7f8;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#1a1a1a">
<div style="max-width:480px;margin:0 auto;padding:24px 16px">
<div style="font-weight:700;font-size:18px;margin-bottom:16px">Nhà 28</div>
<div style="background:#fff;border-radius:16px;padding:20px;border:1px solid #e6e7ea">
<h1 style="font-size:20px;margin:0 0 8px">${esc(opts.title)}</h1>
<p style="margin:0 0 12px;color:#5f636b;line-height:1.5">${esc(opts.intro)}</p>
<table style="width:100%;border-collapse:collapse;font-size:15px">${rows}</table>
${opts.cta ? `<a href="${esc(opts.cta.url)}" style="display:block;margin-top:18px;background:#1a1a1a;color:#fff;text-align:center;padding:14px;border-radius:12px;text-decoration:none;font-weight:600">${esc(opts.cta.label)}</a>` : ''}
${opts.links?.length ? `<p style="margin:14px 0 0;text-align:center;font-size:14px">${opts.links.map((l) => `<a href="${esc(l.url)}" style="color:#2f5bea;font-weight:600;text-decoration:none;margin:0 8px">${esc(l.label)}</a>`).join('·')}</p>` : ''}
</div>
${opts.foot ? `<p style="font-size:13px;color:#80848c;line-height:1.5;margin:16px 4px 0">${esc(opts.foot)}</p>` : ''}
</div></body></html>`;
}

function mail(subject: string, o: Parameters<typeof layout>[0], tg?: string): Mail {
  const text = [o.title, '', o.intro, '', ...o.lines.map(([k, v]) => `${k}: ${v}`), ...(o.cta ? ['', `${o.cta.label}: ${o.cta.url}`] : []),
    ...(o.links ?? []).map((l) => `${l.label}: ${l.url}`), ...(o.foot ? ['', o.foot] : [])].join('\n');
  return { subject, text, html: layout(o), tg };
}

export interface BookingInfo { room: string; when: string; address?: string | null; url: string; calendarUrl?: string; mapUrl?: string }

const extras = (b: BookingInfo) => [...(b.calendarUrl ? [{ label: 'Thêm vào Google Lịch', url: b.calendarUrl }] : []), ...(b.mapUrl ? [{ label: 'Chỉ đường', url: b.mapUrl }] : [])];

/**
 * Tin Telegram gửi khách: tối giản như trang chủ — tiêu đề đậm, phòng, giờ, (địa chỉ khi sắp đi xem),
 * một dòng ghi chú nếu thật cần. Chi tiết và thao tác nằm sau nút "Mở lịch hẹn" bên dưới tin.
 */
export function tgBooking(title: string, b: BookingInfo, opts: { address?: boolean; note?: string } = {}): string {
  return [`<b>${esc(title)}</b>`, esc(b.room), esc(b.when), ...(opts.address && b.address ? [esc(b.address)] : []), ...(opts.note ? ['', esc(opts.note)] : [])].join('\n');
}

const lines = (b: BookingInfo): [string, string][] => [['Phòng', b.room], ['Thời gian', `${b.when} (60 phút)`], ...(b.address ? [['Địa chỉ', b.address] as [string, string]] : [])];

export const mails = {
  confirmed: (b: BookingInfo, needsApproval: boolean, deadline?: string) => mail(needsApproval ? `Đã gửi yêu cầu xem ${b.room} · chờ chủ nhà xác nhận` : `Đã đặt lịch xem ${b.room} · ${b.when}`, {
    title: needsApproval ? 'Đã gửi yêu cầu xem phòng' : 'Lịch xem phòng đã được chốt',
    intro: needsApproval
      ? `Lịch này cần chủ nhà xác nhận. Chủ nhà sẽ phản hồi trước ${deadline ?? 'trong vòng 2 giờ'} (trong khung 08:00–21:00). Nếu chưa được xác nhận trước giờ đó, yêu cầu tự huỷ để bạn chọn giờ khác.`
      : 'Hẹn gặp bạn đúng giờ. Quản lý sẽ gọi nhắc trước 1 giờ.',
    lines: lines(b), cta: { label: 'Xem, đổi hoặc huỷ lịch', url: b.url }, links: extras(b),
    foot: 'Đổi hoặc huỷ trước giờ xem ít nhất 2 giờ để không bị ghi là huỷ muộn. Người dẫn chờ tối đa 15 phút.',
  }, needsApproval ? tgBooking('Đã gửi yêu cầu xem phòng', b, { note: `Chờ chủ nhà xác nhận trước ${deadline ?? '2 giờ tới'}.` }) : tgBooking('Đã đặt lịch xem phòng', b, { address: true })),
  rescheduled: (b: BookingInfo, needsApproval = false) => mail(`Đã đổi lịch xem ${b.room} · ${b.when}`, {
    title: needsApproval ? 'Đã đổi giờ, chờ chủ nhà xác nhận' : 'Đã đổi sang giờ mới',
    intro: needsApproval ? 'Lịch cũ đã được huỷ. Lịch mới cần chủ nhà xác nhận; bạn sẽ nhận email khi được xác nhận.' : 'Lịch cũ đã được huỷ, lịch mới đã chốt.', lines: lines(b), cta: { label: 'Xem lịch hẹn', url: b.url }, links: extras(b),
  }, tgBooking('Đã đổi giờ xem phòng', b, { address: !needsApproval, note: needsApproval ? 'Chờ chủ nhà xác nhận.' : undefined })),
  cancelledByCustomer: (b: BookingInfo) => mail(`Đã huỷ lịch xem ${b.room}`, {
    title: 'Bạn đã huỷ lịch xem phòng', intro: 'Nếu muốn xem lại, bạn có thể chọn giờ khác bất cứ lúc nào.', lines: lines(b),
  }, tgBooking('Đã huỷ lịch xem phòng', b)),
  cancelledByStaff: (b: BookingInfo, reason: string) => mail(`Lịch xem ${b.room} đã bị huỷ`, {
    title: 'Lịch xem phòng đã bị huỷ', intro: `Quản lý đã huỷ lịch này. Lý do: ${reason}. Xin lỗi vì sự bất tiện.`, lines: lines(b),
    cta: { label: 'Nhắn quản lý', url: b.url },
  }, tgBooking('Lịch xem phòng đã bị huỷ', b)),
  approvalTimeout: (b: BookingInfo) => mail(`Yêu cầu xem ${b.room} đã hết hạn chờ xác nhận`, {
    title: 'Chủ nhà chưa kịp xác nhận', intro: 'Rất tiếc, chủ nhà chưa xác nhận kịp yêu cầu xem phòng của bạn nên yêu cầu đã tự huỷ. Bạn có thể chọn giờ khác hoặc nhắn quản lý.',
    lines: lines(b), cta: { label: 'Chọn giờ khác', url: b.url },
  }, tgBooking('Yêu cầu xem phòng đã hết hạn', b, { note: 'Bạn có thể chọn giờ khác.' })),
  approved: (b: BookingInfo) => mail(`Chủ nhà đã xác nhận lịch xem ${b.room}`, {
    title: 'Chủ nhà đã xác nhận lịch', intro: 'Hẹn gặp bạn đúng giờ.', lines: lines(b), cta: { label: 'Xem lịch hẹn', url: b.url }, links: extras(b),
  }, tgBooking('Chủ nhà đã xác nhận', b, { address: true })),
  reminder: (b: BookingInfo) => mail(`Nhắc lịch: xem ${b.room} lúc ${b.when}`, {
    title: 'Sắp tới giờ xem phòng', intro: 'Bạn có lịch xem phòng sắp tới. Nếu không đến được, hãy đổi hoặc huỷ lịch.', lines: lines(b),
    cta: { label: 'Xem lịch hẹn', url: b.url }, links: extras(b),
  }, tgBooking('Sắp tới giờ xem phòng', b, { address: true })),
  bookedByStaff: (b: BookingInfo) => mail(`Quản lý đã đặt lịch xem ${b.room} giúp bạn`, {
    title: 'Lịch xem phòng đã được đặt', intro: 'Quản lý đã đặt lịch giúp bạn theo cuộc gọi / tin nhắn.', lines: lines(b),
  }, tgBooking('Quản lý đã đặt lịch xem phòng giúp bạn', b, { address: true })),
  held: (b: BookingInfo, until: string) => mail(`Lịch xem ${b.room} tạm hoãn`, {
    title: 'Lịch xem phòng tạm hoãn',
    intro: `Phòng đang được giữ cho một khách khác tới hết ngày ${until}. Nếu khách đó không thuê, lịch của bạn sẽ tự khôi phục và bạn nhận được email báo. Bạn cũng có thể huỷ lịch hoặc nhắn quản lý để xem phòng khác.`,
    lines: lines(b), cta: { label: 'Xem lịch hẹn', url: b.url },
  }, tgBooking('Lịch xem phòng tạm hoãn', b, { note: `Phòng đang được giữ đến ${until}.` })),
  restored: (b: BookingInfo) => mail(`Lịch xem ${b.room} đã được khôi phục`, {
    title: 'Lịch xem phòng đã được khôi phục', intro: 'Phòng đã trống trở lại. Lịch xem của bạn vẫn giữ đúng giờ cũ.',
    lines: lines(b), cta: { label: 'Xem lịch hẹn', url: b.url }, links: extras(b),
  }, tgBooking('Lịch xem phòng đã khôi phục', b, { address: true })),
  newMessage: (room: string, body: string, url: string) => mail(`Quản lý ${room} vừa trả lời bạn`, {
    title: 'Bạn có tin nhắn mới', intro: body.slice(0, 500), lines: [['Phòng', room]], cta: { label: 'Mở cuộc trò chuyện', url },
  }, `<b>Tin nhắn mới · ${esc(room)}</b>\n${esc(body.slice(0, 500))}`),
};
