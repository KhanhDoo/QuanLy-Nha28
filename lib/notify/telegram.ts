/** Gửi tin Telegram qua Bot API (D-05). Chưa đặt TELEGRAM_BOT_TOKEN thì bỏ qua, không lỗi. */
export const telegramEnabled = () => !!process.env.TELEGRAM_BOT_TOKEN;

export async function tgCall<T = unknown>(method: string, body: Record<string, unknown>): Promise<T | null> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  const json = (await res.json().catch(() => ({}))) as { ok?: boolean; result?: T; description?: string };
  if (!json.ok) throw new Error(`Telegram ${method}: ${json.description ?? res.status}`);
  return json.result ?? null;
}

/** `html: true` → văn bản theo định dạng HTML của Telegram (<b>…</b>); nội dung người dùng phải được escape trước. */
export async function tgSend(chatId: number | string, text: string, opts: { url?: string; urlLabel?: string; html?: boolean } = {}) {
  return tgCall<{ message_id: number }>('sendMessage', {
    chat_id: chatId,
    text: opts.html ? text : text.slice(0, 4000), // bản HTML: người gọi đã cắt độ dài trước khi escape
    disable_web_page_preview: true,
    ...(opts.html ? { parse_mode: 'HTML' } : {}),
    ...(opts.url ? { reply_markup: { inline_keyboard: [[{ text: opts.urlLabel ?? 'Mở', url: opts.url }]] } } : {}),
  });
}

/** Dấu tham chiếu gắn cuối tin chuyển tiếp, để khi quản lý trả lời biết gửi về cuộc trò chuyện nào. */
export const threadRef = (customerId: string, roomId: string | null) => `#ref ${customerId} ${roomId ?? '-'}`;
export function parseThreadRef(text: string | undefined): { customerId: string; roomId: string | null } | null {
  const m = /#ref ([0-9a-f-]{36}) ([0-9a-f-]{36}|-)/.exec(text ?? '');
  return m ? { customerId: m[1], roomId: m[2] === '-' ? null : m[2] } : null;
}

const escHtml = (x: string) => x.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);
/** Tin cho quản lý: dòng đầu in đậm (cùng kiểu tin gửi khách), phần còn lại giữ nguyên. */
export const boldFirstLine = (text: string) => { const [head, ...rest] = text.slice(0, 3500).split('\n'); return [`<b>${escHtml(head)}</b>`, ...rest.map(escHtml)].join('\n'); };
