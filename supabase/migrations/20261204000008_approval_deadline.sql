-- Nhà 28 · Hạn chủ nhà xác nhận lịch của khách từng vắng mặt (2 giờ trong khung 08:00–21:00). Chạy được nhiều lần.
alter table public.bookings add column if not exists approval_reminded_at timestamptz;
insert into public.app_meta (key, value) values ('schema_version', '8')
on conflict (key) do update set value = excluded.value, updated_at = now();
