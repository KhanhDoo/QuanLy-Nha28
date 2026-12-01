-- Nhà 28 · Khách bấm ♥ để lưu phòng vào "Phòng đã lưu". Chạy được nhiều lần.
create table if not exists public.customer_favorites (
  customer_id uuid not null references public.customers (id) on delete cascade,
  room_id uuid not null references public.rooms (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (customer_id, room_id)
);
alter table public.customer_favorites enable row level security;
create index if not exists customer_favorites_room on public.customer_favorites (room_id);

insert into public.app_meta (key, value) values ('schema_version', '5')
on conflict (key) do update set value = excluded.value, updated_at = now();
