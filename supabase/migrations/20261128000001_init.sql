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
