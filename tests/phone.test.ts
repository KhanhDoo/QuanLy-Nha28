import { describe, expect, it } from 'vitest';
import { maskPhone, toE164, toLocal } from '@/lib/phone';

describe('số điện thoại', () => {
  it('chuẩn hoá về +84', () => {
    expect(toE164('0912 345 678')).toBe('+84912345678');
    expect(toE164('+84912345678')).toBe('+84912345678');
    expect(toE164('84912345678')).toBe('+84912345678');
    expect(toE164('0212345678')).toBeNull(); // không phải di động
    expect(toE164('12345')).toBeNull();
  });
  it('đổi về dạng 0… và che số', () => {
    expect(toLocal('84912345678')).toBe('0912345678');
    expect(toLocal('+84912345678')).toBe('0912345678');
    expect(maskPhone('0912345678')).toBe('0912•••678');
  });
});

import { coordsFromMapsUrl, placeEmbed, placeUrl } from '../lib/booking/links';

describe('Google Maps', () => {
  it('lấy toạ độ ghim ưu tiên hơn tâm bản đồ', () => {
    expect(coordsFromMapsUrl('https://www.google.com/maps/place/Nh%C3%A0+28/@10.7873839,106.7654135,17z/data=!3m1!4b1!4m6!3m5!1s0x3175:0x22!8m2!3d10.7873786!4d106.7679884!16s')).toEqual({ lat: 10.7873786, lng: 106.7679884 });
    expect(coordsFromMapsUrl('https://www.google.com/maps/@10.78,106.76,17z')).toEqual({ lat: 10.78, lng: 106.76 });
    expect(coordsFromMapsUrl('https://maps.app.goo.gl/abc')).toBeNull();
  });
  it('liên kết và bản đồ nhúng', () => {
    expect(placeUrl({ address: 'A', map_url: 'https://maps.app.goo.gl/x' })).toBe('https://maps.app.goo.gl/x');
    expect(placeUrl({ address: null })).toBeNull();
    expect(placeEmbed({ address: 'x', map_lat: 1.5, map_lng: 2 })).toContain('q=1.5%2C2');
  });
});
