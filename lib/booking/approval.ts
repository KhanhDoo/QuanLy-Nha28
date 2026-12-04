/**
 * BR-26: lịch của khách từng vắng mặt cần chủ nhà xác nhận.
 * Hạn phản hồi: 2 giờ làm việc (08:00–21:00 giờ Việt Nam) kể từ lúc đặt, và không muộn hơn 2 giờ trước giờ xem
 * (để khách còn kịp đổi / huỷ theo BR-20, BR-23). Đặt ngoài giờ thì tính từ 08:00 hôm sau.
 */
export const APPROVAL_HOURS = 2;
const VN = 7 * 3600_000;
const OPEN = 8; const CLOSE = 21;

export function approvalDeadline(createdAt: Date, startsAt: Date): Date {
  let t = createdAt.getTime();
  let left = APPROVAL_HOURS * 3600_000;
  for (let guard = 0; guard < 10 && left > 0; guard++) {
    const local = new Date(t + VN);
    const h = local.getUTCHours() + local.getUTCMinutes() / 60;
    const dayStart = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - VN;
    if (h < OPEN) { t = dayStart + OPEN * 3600_000; continue; }
    if (h >= CLOSE) { t = dayStart + 24 * 3600_000 + OPEN * 3600_000; continue; }
    const closeAt = dayStart + CLOSE * 3600_000;
    const use = Math.min(left, closeAt - t);
    t += use; left -= use;
  }
  return new Date(Math.min(t, startsAt.getTime() - 2 * 3600_000));
}
