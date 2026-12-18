import { formatVnd } from '@/lib/booking/time';
import { promoPrice } from '@/lib/house';

/** Giá sau ưu đãi + giá gốc gạch ngang (không còn ưu đãi thì chỉ giá gốc). */
export function Price({ price }: { price: number | null }) {
  const deal = promoPrice(price);
  if (deal == null) return <span className="num">{formatVnd(price)}</span>;
  return <><span className="num">{formatVnd(deal)}</span> <s className="num"><span className="sr">giá gốc </span>{formatVnd(price)}</s><span className="sr"> mỗi tháng</span></>;
}
