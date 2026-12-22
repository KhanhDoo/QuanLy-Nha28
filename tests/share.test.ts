import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { HOME_SHARE_IMAGE, roomShareImage, roomShareTitle, roomSlugInPath, shareCover, shareTags } from '@/lib/share';

const room = { slug: '201', name: 'Phòng 201', price_vnd: 7_500_000, area_m2: 25, photos: ['https://x.vn/a/179-bde.jpg'] };

describe('AC-CHUNG-02.3 thẻ xem trước khi gửi đường dẫn', () => {
  test('AC-CHUNG-02.3 luôn có tiêu đề, mô tả và ảnh 1200×630', () => {
    const t = shareTags({ title: 'A', description: 'B' });
    expect(t.openGraph).toMatchObject({ title: 'A', description: 'B', images: [{ url: HOME_SHARE_IMAGE, width: 1200, height: 630 }] });
    expect(t.twitter).toMatchObject({ card: 'summary_large_image', images: [HOME_SHARE_IMAGE] });
  });
  test('AC-CHUNG-02.3 ảnh phòng đổi theo ảnh bìa; chưa có ảnh thì dùng ảnh tòa nhà', () => {
    expect(roomShareImage(room)).toBe('/p/201/anh-chia-se?v=179-bde');
    expect(roomShareImage({ ...room, photos: [] })).toBe(HOME_SHARE_IMAGE);
  });
  test('AC-CHUNG-02.3 phòng 101, 201, 301 dùng ba ảnh khác nhau dù chung bộ ảnh; ảnh chọn bị xoá thì về ảnh bìa', () => {
    const u = (f: string) => `https://x.vn/room-photos/${f}.jpg`;
    expect(shareCover('201', [u('bia'), u('1796890866894-ad95b3cf')])).toBe(u('1796890866894-ad95b3cf'));
    expect(shareCover('phong-301', [u('bia'), u('khac'), u('1796890883691-551e808b')])).toBe(u('1796890883691-551e808b'));
    expect(shareCover('home', [u('bia'), u('1796703491370-b8a309e7')])).toBe(u('1796703491370-b8a309e7'));
    expect(shareCover('201', [u('bia'), u('khac')])).toBe(u('bia'));
    expect(shareCover('phong-999', [u('bia')])).toBe(u('bia'));
    expect(shareCover('201', [])).toBeNull();
  });
  test('AC-CHUNG-02.3 tiêu đề phòng có giá', () => {
    expect(roomShareTitle(room)).toMatch(/^Phòng 201 · 7\.500\.000.*\/tháng · 25 m²$/);
    expect(roomShareTitle({ ...room, price_vnd: null, area_m2: null })).toBe('Phòng 201');
  });
  test('AC-CHUNG-02.3 nhận ra phòng trong đường dẫn đăng nhập', () => {
    expect(roomSlugInPath('/p/phong-101/chon-gio/giu')).toBe('phong-101');
    expect(roomSlugInPath('/p/201?x=1')).toBe('201');
    for (const bad of [undefined, null, '/lich-hen', '/p/', '//p/201', '/p/%2e%2e/x']) expect(roomSlugInPath(bad)).toBeNull();
  });
  test('AC-CHUNG-02.3 trang khách nào khai báo metadata cũng dùng shareTags', () => {
    const app = path.resolve(__dirname, '../app');
    const pages = (readdirSync(app, { recursive: true }) as string[]).map((f) => f.replace(/\\/g, '/'))
      .filter((f) => /(^|\/)(page|layout)\.tsx$/.test(f) && !f.startsWith('quan-ly/') && !f.startsWith('kiem-tra/'));
    expect(pages.length).toBeGreaterThan(10);
    expect(pages.filter((f) => !readFileSync(path.join(app, f), 'utf8').includes('...shareTags('))).toEqual([]);
  });
});
