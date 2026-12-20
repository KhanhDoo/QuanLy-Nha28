import { describe, expect, it } from 'vitest';
import { heroPhotos, roomTraits, splitAbout } from '@/lib/home';

const ABOUT = 'Căn hộ yên tĩnh.\n\n• Phòng 25 m²\n• Camera 24/7, sân thượng\n• Thang máy và bãi xe vân tay: hoàn thiện giữa tháng 2/2027\n\n🎁 Giảm 500k/tháng cho khách cọc trước 15/1/2027.';

describe('splitAbout', () => {
  it('tách đoạn đầu, bỏ dòng ưu đãi và tiện ích đang làm', () => {
    expect(splitAbout(ABOUT, new Date('2026-12-20T00:00:00Z'))).toEqual({ intro: 'Căn hộ yên tĩnh.', points: ['Phòng 25 m²', 'Camera 24/7, sân thượng'] });
  });
  it('không có gạch đầu dòng hoặc để trống', () => {
    expect(splitAbout('Một.\nHai.')).toEqual({ intro: 'Một. Hai.', points: [] });
    expect(splitAbout(null)).toEqual({ intro: '', points: [] });
  });
});

describe('thẻ phòng và ảnh', () => {
  it('chỉ lấy điểm khác nhau, tối đa 2', () => {
    expect(roomTraits(['Nước nóng', 'Ban công', 'Tách bếp', 'Máy giặt riêng', 'Tủ đồ gỗ'])).toEqual(['Tách bếp', 'Máy giặt riêng']);
    expect(roomTraits(['Ban công'])).toEqual([]);
  });
  it('ảnh trong phòng lên đầu trang, không lặp ở mục Không gian', () => {
    const p = ['Bìa', 'Lan can', 'Phòng ngủ', 'Góc làm việc', 'Sân thượng'].map((label) => ({ label }));
    const r = heroPhotos(p);
    expect(r.side.map((x) => x.label)).toEqual(['Phòng ngủ', 'Góc làm việc']);
    expect(r.spaces.map((x) => x.label)).toEqual(['Lan can', 'Sân thượng']);
    expect(heroPhotos(p.slice(0, 2))).toEqual({ side: [], spaces: [p[1]] });
    expect(heroPhotos([])).toEqual({ side: [], spaces: [] });
  });
});
