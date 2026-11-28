-- Dữ liệu mẫu cho bản demo: 2 phòng và lịch rảnh 7 ngày tới (09:00, 10:30, 13:30, 15:00, 16:30, 18:00 giờ Việt Nam).
-- Chạy trong Supabase → SQL Editor sau khi đã chạy các file migrations. Chạy lại được nhiều lần.
insert into public.rooms (slug, name, area_m2, price_vnd, deposit_months, electricity_vnd_kwh, water_vnd_person,
                          service_fee_vnd, internet_vnd, parking_vnd, amenities, address, description)
values
  ('phong-302', 'Phòng 302', 20, 3500000, 1, 3800, 100000, 150000, 100000, 100000,
   array['Máy lạnh', 'Nóng lạnh', 'Giường, tủ', 'WC riêng', 'Ban công', 'Chỗ để xe', 'Giờ giấc tự do'],
   '[Địa chỉ mẫu], [Quận]', 'Phòng tầng 3, cửa sổ thoáng. Đây là dữ liệu mẫu, hãy sửa lại cho đúng.'),
  ('phong-205', 'Phòng 205', 18, 3200000, 1, 3800, 100000, 150000, 100000, 100000,
   array['Máy lạnh', 'Nóng lạnh', 'Giường, tủ', 'WC riêng', 'Chỗ để xe'],
   '[Địa chỉ mẫu], [Quận]', 'Dữ liệu mẫu.')
on conflict (slug) do nothing;

insert into public.availability_slots (room_id, starts_at, ends_at)
select r.id, s.t, s.t + interval '60 minutes'
from public.rooms r
cross join lateral (
  select (d::date + h::time) at time zone 'Asia/Ho_Chi_Minh' as t
  from generate_series((now() at time zone 'Asia/Ho_Chi_Minh')::date, (now() at time zone 'Asia/Ho_Chi_Minh')::date + 7, interval '1 day') d,
       unnest(array['09:00', '10:30', '13:30', '15:00', '16:30', '18:00']) h
) s
where r.slug in ('phong-302', 'phong-205')
on conflict (room_id, starts_at) do nothing;
