-- Nhà 28 · Trang chủ: đoạn giới thiệu tòa nhà và danh sách địa điểm xung quanh. Chạy được nhiều lần.

alter table public.building add column if not exists description text;
alter table public.building add column if not exists nearby jsonb not null default '[]'::jsonb;  -- [{ "name": "Chợ Bình Trưng", "note": "3 phút" }]

do $$ begin
  alter table public.building add constraint building_description_len check (description is null or char_length(description) <= 600);
exception when duplicate_object then null; end $$;

insert into public.app_meta (key, value) values ('schema_version', '12')
on conflict (key) do update set value = excluded.value, updated_at = now();
