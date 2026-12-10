-- Nhà 28 · Nguồn khách: lịch hẹn ghi lại khách đến từ đâu (quảng cáo, nhóm Zalo, Chợ Tốt…). Chạy được nhiều lần.
-- attribution = { "last": {s,m,c,n,ref,app,at}, "first": {…} }  — s=utm_source, m=utm_medium, c=utm_campaign,
-- n=utm_content, ref=trang dẫn tới, app=trình duyệt trong ứng dụng (facebook/instagram/zalo/…), at=thời điểm.

alter table public.bookings add column if not exists attribution jsonb;
alter table public.customers add column if not exists first_touch jsonb;
create index if not exists bookings_created_at on public.bookings (created_at desc);

insert into public.app_meta (key, value) values ('schema_version', '13')
on conflict (key) do update set value = excluded.value, updated_at = now();
