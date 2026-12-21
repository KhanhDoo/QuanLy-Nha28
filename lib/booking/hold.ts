import { createSupabaseAdmin } from '@/lib/supabase/admin';
import { bookingErrorCode } from './errors';
import { pickPath } from './pending-hold';

/** Giữ giờ 15 phút cho khách; trả về trang tiếp theo: màn xác nhận, hoặc trang chọn giờ kèm mã lỗi. */
export async function holdAndNext(customerId: string, slug: string, slotId: string, day: string): Promise<string> {
  const { data, error } = await createSupabaseAdmin().rpc('hold_slot', { p_customer: customerId, p_slot: slotId });
  if (error) {
    const back = pickPath(slug, day);
    return `${back}${day ? '&' : '?'}loi=${bookingErrorCode(error.message)}`;
  }
  return `/dat-lich/${data}`;
}
