-- Nhà 28 · CÀI ĐẶT MỘT LẦN: dán toàn bộ file này vào Supabase → SQL Editor → Run.
-- Trước khi chạy: sửa email ở cuối file thành Gmail của chủ nhà.
-- File được ghép từ supabase/migrations/*.sql và supabase/seed-demo.sql (tạo bằng scripts/build-setup.sh).

-- ===== supabase/migrations/20261128000001_init.sql =====
-- Nhà 28 · Đặt lịch xem phòng · cấu trúc dữ liệu ban đầu
-- Mã quy tắc trong chú thích: BR-xx (phía khách), QL-xx (phía quản lý), D-xx (bản demo).
-- Toàn bộ bảng bật Row Level Security và KHÔNG có policy nào: trình duyệt (khoá anon) không
-- đọc/ghi trực tiếp được. Mọi truy cập đi qua máy chủ của website bằng khoá service role,
-- sau khi máy chủ đã kiểm tra đăng nhập và quyền (lib/auth).

create extension if not exists citext;

-- ---------------------------------------------------------------- nhân sự & quyền
create table public.staff (
  id uuid primary key default gen_random_uuid(),
  email citext not null unique,
  full_name text,
  role text not null check (role in ('owner', 'manager')),            -- QL-01
  can_manage_bookings boolean not null default true,                  -- QL-34: đặt giúp / đổi / huỷ
  can_edit_availability boolean not null default true,                -- QL-34: sửa lịch rảnh
  can_mark_rented boolean not null default false,                     -- QL-34: đánh dấu đã thuê
  active boolean not null default true,                               -- QL-32: thu hồi quyền
  user_id uuid unique references auth.users (id) on delete set null,  -- gắn sau lần đăng nhập đầu
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- phòng
create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,40}$'),       -- đường dẫn /p/<slug> (QL-21)
  name text not null,
  area_m2 numeric(6,1),
  price_vnd integer check (price_vnd >= 0),
  deposit_months numeric(3,1),
  electricity_vnd_kwh integer,
  water_vnd_person integer,
  service_fee_vnd integer,
  internet_vnd integer,
  parking_vnd integer,
  amenities text[] not null default '{}',
  description text,
  address text,
  status text not null default 'trong'
    check (status in ('trong', 'dang_giu', 'da_thue', 'dang_sua')),   -- QL-20
  held_until date,                                                    -- BR-29, QL-23
  link_enabled boolean not null default true,                         -- QL-21, BR-14
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.room_photos (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  storage_path text not null,
  sort integer not null default 0
);

create table public.staff_rooms (                                     -- QL-03: phòng được giao
  staff_id uuid not null references public.staff (id) on delete cascade,
  room_id uuid not null references public.rooms (id) on delete cascade,
  primary key (staff_id, room_id)
);

-- ---------------------------------------------------------------- lịch rảnh (BR-01..07, QL-05)
create table public.availability_slots (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  guide_staff_id uuid references public.staff (id) on delete set null,
  created_by uuid references public.staff (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (room_id, starts_at),
  check (ends_at - starts_at = interval '60 minutes')                 -- BR-01
);

-- ---------------------------------------------------------------- khách
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete set null,  -- D-02: đăng nhập Google
  email citext,
  full_name text,
  phone text,                                                         -- chưa xác thực trong bản demo
  no_show_count integer not null default 0,                           -- BR-26
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- lịch hẹn (trạng thái S1..S6)
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  slot_id uuid not null references public.availability_slots (id) on delete restrict,
  customer_id uuid not null references public.customers (id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null check (status in (
    'holding',     -- S1 đang giữ chỗ 15 phút (BR-09)
    'confirmed',   -- S2 đã chốt
    'room_held',   -- S3 phòng đang được giữ (cọc tạm của khách khác)
    'viewed',      -- S4 đã xem
    'no_show',     -- S5 vắng mặt
    'cancelled'    -- S6 đã huỷ
  )),
  hold_expires_at timestamptz,
  source text not null default 'link' check (source in ('link', 'staff')),   -- QL-15 đặt giúp
  created_by_staff_id uuid references public.staff (id) on delete set null,
  note text,
  needs_owner_approval boolean not null default false,               -- BR-26, QL-16
  reschedule_count integer not null default 0 check (reschedule_count <= 2), -- BR-24
  call_attempts integer not null default 0,                          -- QL-12
  call_result text check (call_result in ('confirmed', 'reschedule', 'cancel', 'no_answer')),
  viewing_result text check (viewing_result in ('liked', 'considering', 'not_liked', 'no_show')),
  cancel_reason text,
  cancelled_late boolean not null default false,                     -- BR-23
  cancelled_by text check (cancelled_by in ('customer', 'staff', 'system')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'holding' or hold_expires_at is not null)
);

-- Chống đặt trùng: mỗi khung giờ chỉ một lịch còn hiệu lực (BR-06). Hai người bấm cùng lúc
-- thì lệnh ghi thứ hai bị cơ sở dữ liệu từ chối.
create unique index bookings_one_active_per_slot
  on public.bookings (slot_id)
  where status in ('holding', 'confirmed', 'room_held');

-- Mỗi khách một lịch còn hiệu lực cho mỗi phòng (BR-39).
create unique index bookings_one_active_per_customer_room
  on public.bookings (customer_id, room_id)
  where status in ('holding', 'confirmed', 'room_held');

create index bookings_starts_at on public.bookings (starts_at);
create index bookings_customer on public.bookings (customer_id);

-- Tối đa 2 lịch còn hiệu lực mỗi khách (BR-12). Khoá theo khách để hai yêu cầu song song
-- không cùng lọt qua.
create function public.enforce_customer_active_limit() returns trigger
language plpgsql as $$
declare
  active_count integer;
begin
  if new.status not in ('holding', 'confirmed', 'room_held') then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.status in ('holding', 'confirmed', 'room_held') then
    return new;
  end if;
  perform pg_advisory_xact_lock(hashtext(new.customer_id::text));
  select count(*) into active_count
    from public.bookings
   where customer_id = new.customer_id
     and status in ('holding', 'confirmed', 'room_held')
     and id <> new.id;
  if active_count >= 2 then
    raise exception 'CUSTOMER_ACTIVE_LIMIT' using errcode = 'P0001';
  end if;
  return new;
end $$;

create trigger bookings_customer_active_limit
  before insert or update of status on public.bookings
  for each row execute function public.enforce_customer_active_limit();

create function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger bookings_touch before update on public.bookings
  for each row execute function public.touch_updated_at();
create trigger rooms_touch before update on public.rooms
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- đăng nhập quản lý (QL-02, QL-30..32)
create table public.staff_login_challenges (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references public.staff (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0,
  locked_until timestamptz,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);
create index staff_login_challenges_user on public.staff_login_challenges (user_id, created_at desc);

create table public.staff_sessions (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references public.staff (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  token_hash text not null unique,
  remember boolean not null default false,
  user_agent text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  last_seen_at timestamptz not null default now(),
  revoked_at timestamptz
);
create index staff_sessions_staff on public.staff_sessions (staff_id);

-- ---------------------------------------------------------------- tin nhắn, khách quan tâm, nhật ký
create table public.messages (                                        -- QL-26..29
  id uuid primary key default gen_random_uuid(),
  room_id uuid references public.rooms (id) on delete set null,
  customer_id uuid not null references public.customers (id) on delete cascade,
  booking_id uuid references public.bookings (id) on delete set null,
  direction text not null check (direction in ('customer', 'staff')),
  body text not null check (length(body) between 1 and 2000),
  staff_id uuid references public.staff (id) on delete set null,
  telegram_message_id bigint,
  created_at timestamptz not null default now()
);

create table public.interested_customers (                            -- QL-24, QL-25
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers (id) on delete set null,
  full_name text,
  phone text,
  need text,
  room_id uuid references public.rooms (id) on delete set null,
  reason text check (reason in ('not_ready', 'no_room', 'considering')),
  last_contact_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.audit_log (                                       -- QL-04
  id bigint generated always as identity primary key,
  actor_staff_id uuid references public.staff (id) on delete set null,
  actor_customer_id uuid references public.customers (id) on delete set null,
  action text not null,
  entity text,
  entity_id uuid,
  detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- khoá truy cập trực tiếp từ trình duyệt
alter table public.staff enable row level security;
alter table public.rooms enable row level security;
alter table public.room_photos enable row level security;
alter table public.staff_rooms enable row level security;
alter table public.availability_slots enable row level security;
alter table public.customers enable row level security;
alter table public.bookings enable row level security;
alter table public.staff_login_challenges enable row level security;
alter table public.staff_sessions enable row level security;
alter table public.messages enable row level security;
alter table public.interested_customers enable row level security;
alter table public.audit_log enable row level security;

-- ===== supabase/migrations/20261128000002_booking_functions.sql =====
-- Nhà 28 · các thao tác đặt lịch phía khách, chạy trọn gói trong cơ sở dữ liệu.
-- Mỗi hàm hoặc thành công hết, hoặc không thay đổi gì. Lỗi nghiệp vụ trả về bằng mã trong thông báo lỗi
-- (ví dụ 'SLOT_TAKEN'), máy chủ website đổi mã thành câu thông báo cho khách.

-- Khung đặt lịch: trước ít nhất 4 giờ (BR-10), tối đa 7 ngày (BR-11).
create function public._assert_slot_bookable(p_slot public.availability_slots, p_now timestamptz)
returns void language plpgsql as $$
declare
  r public.rooms;
begin
  select * into r from public.rooms where id = p_slot.room_id;
  if not found or not r.link_enabled or r.status in ('da_thue', 'dang_sua') then
    raise exception 'ROOM_UNAVAILABLE';
  end if;
  if p_slot.starts_at < p_now + interval '4 hours' or p_slot.starts_at > p_now + interval '7 days' then
    raise exception 'SLOT_OUT_OF_WINDOW';
  end if;
end $$;

-- Nhả các lượt giữ chỗ đã quá 15 phút (BR-09). Đợt 5 sẽ chạy định kỳ; ở đây gọi trước mỗi thao tác.
create function public.release_expired_holds(p_now timestamptz default now())
returns integer language plpgsql as $$
declare
  n integer;
begin
  update public.bookings
     set status = 'cancelled', cancelled_by = 'system', cancel_reason = 'Hết thời gian giữ chỗ'
   where status = 'holding' and hold_expires_at <= p_now;
  get diagnostics n = row_count;
  return n;
end $$;

-- Giữ chỗ 15 phút khi khách bấm chọn một khung giờ (BR-09).
create function public.hold_slot(p_customer uuid, p_slot uuid, p_now timestamptz default now())
returns uuid language plpgsql as $$
declare
  s public.availability_slots;
  new_id uuid;
begin
  select * into s from public.availability_slots where id = p_slot;
  if not found then raise exception 'SLOT_NOT_FOUND'; end if;
  perform public._assert_slot_bookable(s, p_now);
  perform public.release_expired_holds(p_now);
  -- Khách chọn lại giờ khác của cùng phòng: nhả lượt giữ cũ của chính khách đó.
  update public.bookings
     set status = 'cancelled', cancelled_by = 'customer', cancel_reason = 'Chọn giờ khác'
   where customer_id = p_customer and room_id = s.room_id and status = 'holding';
  begin
    insert into public.bookings (room_id, slot_id, customer_id, starts_at, ends_at, status, hold_expires_at, source)
    values (s.room_id, s.id, p_customer, s.starts_at, s.ends_at, 'holding', p_now + interval '15 minutes', 'link')
    returning id into new_id;
  exception when unique_violation then
    if exists (select 1 from public.bookings where slot_id = s.id and status in ('holding', 'confirmed', 'room_held')) then
      raise exception 'SLOT_TAKEN';
    end if;
    raise exception 'ALREADY_BOOKED_ROOM';
  end;
  return new_id;
end $$;

-- Khách bấm "Đặt lịch": chốt lịch đang giữ (BR-17), lưu họ tên, SĐT, ghi chú (BR-15).
-- Khách từng vắng mặt thì lịch cần chủ nhà xác nhận (BR-26, QL-16).
create function public.confirm_booking(
  p_booking uuid, p_customer uuid, p_full_name text, p_phone text, p_note text, p_now timestamptz default now()
) returns public.bookings language plpgsql as $$
declare
  b public.bookings;
  c public.customers;
begin
  select * into b from public.bookings where id = p_booking for update;
  if not found or b.customer_id <> p_customer then raise exception 'BOOKING_NOT_FOUND'; end if;
  if b.status = 'confirmed' then return b; end if;
  if b.status <> 'holding' or b.hold_expires_at <= p_now then raise exception 'HOLD_EXPIRED'; end if;
  if coalesce(trim(p_full_name), '') = '' then raise exception 'NAME_REQUIRED'; end if;
  if coalesce(p_phone, '') !~ '^(\+84|0)[0-9]{9,10}$' then raise exception 'PHONE_INVALID'; end if;
  update public.customers set full_name = trim(p_full_name), phone = p_phone
   where id = p_customer returning * into c;
  update public.bookings
     set status = 'confirmed', hold_expires_at = null, note = nullif(trim(p_note), ''),
         needs_owner_approval = c.no_show_count > 0
   where id = p_booking returning * into b;
  return b;
end $$;

-- Đổi lịch: trước giờ xem ít nhất 2 giờ, tối đa 2 lần mỗi lịch; lịch cũ giữ nguyên tới khi giờ mới chốt
-- được (BR-20, BR-24). Huỷ lịch cũ và tạo lịch mới trong cùng một giao dịch.
create function public.reschedule_booking(p_booking uuid, p_customer uuid, p_new_slot uuid, p_now timestamptz default now())
returns uuid language plpgsql as $$
declare
  b public.bookings;
  s public.availability_slots;
  new_id uuid;
begin
  select * into b from public.bookings where id = p_booking for update;
  if not found or b.customer_id <> p_customer then raise exception 'BOOKING_NOT_FOUND'; end if;
  if b.status <> 'confirmed' then raise exception 'NOT_RESCHEDULABLE'; end if;
  if b.starts_at - p_now < interval '2 hours' then raise exception 'TOO_LATE'; end if;
  if b.reschedule_count >= 2 then raise exception 'RESCHEDULE_LIMIT'; end if;
  select * into s from public.availability_slots where id = p_new_slot;
  if not found or s.room_id <> b.room_id then raise exception 'SLOT_NOT_FOUND'; end if;
  if s.id = b.slot_id then raise exception 'SAME_SLOT'; end if;
  perform public._assert_slot_bookable(s, p_now);
  perform public.release_expired_holds(p_now);
  update public.bookings
     set status = 'cancelled', cancelled_by = 'customer', cancel_reason = 'Đổi lịch'
   where id = b.id;
  begin
    insert into public.bookings (room_id, slot_id, customer_id, starts_at, ends_at, status, source, note,
                                 needs_owner_approval, reschedule_count, created_by_staff_id)
    values (b.room_id, s.id, b.customer_id, s.starts_at, s.ends_at, 'confirmed', b.source, b.note,
            b.needs_owner_approval, b.reschedule_count + 1, b.created_by_staff_id)
    returning id into new_id;
  exception when unique_violation then
    raise exception 'SLOT_TAKEN';  -- toàn bộ hàm quay lại, lịch cũ vẫn còn
  end;
  return new_id;
end $$;

-- Huỷ lịch (BR-21, BR-23): huỷ trong vòng 2 giờ trước giờ xem vẫn được, ghi "huỷ muộn".
create function public.cancel_booking(p_booking uuid, p_customer uuid, p_reason text, p_now timestamptz default now())
returns public.bookings language plpgsql as $$
declare
  b public.bookings;
begin
  select * into b from public.bookings where id = p_booking for update;
  if not found or b.customer_id <> p_customer then raise exception 'BOOKING_NOT_FOUND'; end if;
  if b.status not in ('holding', 'confirmed', 'room_held') then raise exception 'NOT_CANCELLABLE'; end if;
  update public.bookings
     set status = 'cancelled', cancelled_by = 'customer',
         cancel_reason = coalesce(nullif(trim(p_reason), ''), 'Không nêu lý do'),
         cancelled_late = (b.status <> 'holding' and b.starts_at - p_now < interval '2 hours')
   where id = b.id returning * into b;
  return b;
end $$;

-- Chỉ máy chủ (service role) gọi được các hàm này; trình duyệt không gọi trực tiếp.
revoke execute on function public._assert_slot_bookable(public.availability_slots, timestamptz) from public, anon, authenticated;
revoke execute on function public.release_expired_holds(timestamptz) from public, anon, authenticated;
revoke execute on function public.hold_slot(uuid, uuid, timestamptz) from public, anon, authenticated;
revoke execute on function public.confirm_booking(uuid, uuid, text, text, text, timestamptz) from public, anon, authenticated;
revoke execute on function public.reschedule_booking(uuid, uuid, uuid, timestamptz) from public, anon, authenticated;
revoke execute on function public.cancel_booking(uuid, uuid, text, timestamptz) from public, anon, authenticated;

-- ===== supabase/seed-demo.sql =====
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

-- ===== Tài khoản chủ nhà đầu tiên =====
-- SỬA email bên dưới thành Gmail của chủ nhà rồi mới bấm Run.
insert into public.staff (email, full_name, role, active, can_mark_rented)
values ('email-chu-nha@gmail.com', 'Chủ nhà', 'owner', true, true)
on conflict (email) do update set role = 'owner', active = true;
