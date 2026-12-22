import { formatVnd } from '@/lib/booking/time';
import { firstMonthPrice } from '@/lib/house';

/** Giá thuê mỗi tháng; còn ưu đãi thì thêm dòng giá tháng đầu. Giá chính luôn là giá gốc vì ưu đãi chỉ áp dụng một tháng. */
export function Price({ price }: { price: number | null }) {
  const first = firstMonthPrice(price);
  return (
    <>
      <span className="num">{formatVnd(price)}</span>{price != null && <span className="price-unit">/tháng</span>}
      {first != null && <span className="price-first">Tháng đầu <b className="num">{formatVnd(first)}</b></span>}
    </>
  );
}
