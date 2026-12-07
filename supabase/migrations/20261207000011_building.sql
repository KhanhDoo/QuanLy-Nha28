-- Nhà 28 · Trang chủ: thông tin tòa nhà (một dòng duy nhất) và ảnh không gian chung. Chạy được nhiều lần.

create table if not exists public.building (
  id          smallint primary key default 1 check (id = 1),
  name        text not null default 'Nhà 28',
  area_label  text,                 -- dòng nhỏ dưới tên, ví dụ "Bình Trưng, TP. Thủ Đức"
  address     text,                 -- địa chỉ đầy đủ ở cuối trang
  map_url     text,                 -- liên kết "Chia sẻ" của Google Maps (nút Chỉ đường)
  map_lat     double precision,
  map_lng     double precision,
  zalo_url    text,                 -- https://zalo.me/<số điện thoại>
  amenities   text[] not null default '{}',
  updated_at  timestamptz not null default now()
);
alter table public.building enable row level security;

-- Ảnh đầu tiên (sort nhỏ nhất) là ảnh bìa; các ảnh sau hiện ở mục "Không gian" kèm nhãn.
create table if not exists public.building_photos (
  id            uuid primary key default gen_random_uuid(),
  storage_path  text not null unique,
  label         text check (label is null or char_length(label) <= 40),
  sort          integer not null default 0,
  created_at    timestamptz not null default now()
);
alter table public.building_photos enable row level security;
create index if not exists building_photos_sort on public.building_photos (sort);

-- Dòng mặc định: lấy vị trí từ phòng đầu tiên đã có bản đồ.
insert into public.building (id, area_label, address, map_url, map_lat, map_lng, amenities)
select 1, null, r.address, r.map_url, r.map_lat, r.map_lng, '{camera,khu_giat}'
from (select 1) x
left join lateral (select address, map_url, map_lat, map_lng from public.rooms where map_lat is not null order by created_at limit 1) r on true
on conflict (id) do nothing;

insert into public.app_meta (key, value) values ('schema_version', '11')
on conflict (key) do update set value = excluded.value, updated_at = now();
