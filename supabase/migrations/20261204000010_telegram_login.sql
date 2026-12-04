-- Nhà 28 · Khách đăng nhập bằng Telegram: bot xin "Chia sẻ số điện thoại" (số do Telegram xác minh, không tốn SMS).
-- Khách đã đăng nhập bằng Telegram nhận thông báo lịch hẹn qua Telegram. Chạy được nhiều lần.

alter table public.customers add column if not exists telegram_chat_id bigint;

create table if not exists public.customer_tg_logins (
  token        text primary key,
  created_at   timestamptz not null default now(),
  expires_at   timestamptz not null,
  chat_id      bigint,
  tg_user_id   bigint,
  phone        text,
  verified_at  timestamptz,
  used_at      timestamptz
);
alter table public.customer_tg_logins enable row level security;
create index if not exists customer_tg_logins_chat on public.customer_tg_logins (chat_id, created_at desc);


-- Vị trí Google Maps của phòng: dán đường liên kết "Chia sẻ" của địa điểm; toạ độ dùng cho bản đồ nhúng.
alter table public.rooms add column if not exists map_url text;
alter table public.rooms add column if not exists map_lat double precision;
alter table public.rooms add column if not exists map_lng double precision;

insert into public.app_meta (key, value) values ('schema_version', '10')
on conflict (key) do update set value = excluded.value, updated_at = now();
