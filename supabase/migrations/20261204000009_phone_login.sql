-- Nhà 28 · Khách đăng nhập bằng số điện thoại (OTP SMS / sau này ZNS). Chạy được nhiều lần.
alter table public.customers add column if not exists phone_verified boolean not null default false;
create index if not exists customers_phone on public.customers (phone);
insert into public.app_meta (key, value) values ('schema_version', '9')
on conflict (key) do update set value = excluded.value, updated_at = now();
