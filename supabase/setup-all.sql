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

-- ===== supabase/migrations/20261129000003_staff_ops.sql =====
-- Nhà 28 · Đợt 3–5: thao tác phía quản lý, Telegram, tin nhắn, việc tự động.
-- Chạy được nhiều lần (idempotent). Mọi hàm chỉ máy chủ (service role) gọi được.

-- ---------------------------------------------------------------- cột mới
alter table public.availability_slots add column if not exists active boolean not null default true;
alter table public.staff add column if not exists telegram_chat_id bigint;
alter table public.staff add column if not exists telegram_link_code text;
alter table public.staff add column if not exists telegram_link_expires timestamptz;
alter table public.bookings add column if not exists staff_reminded_at timestamptz;
alter table public.bookings add column if not exists customer_reminded_at timestamptz;
alter table public.bookings add column if not exists viewing_note text;
alter table public.bookings add column if not exists last_call_at timestamptz;
alter table public.interested_customers add column if not exists note text;
alter table public.interested_customers add column if not exists closed_at timestamptz;
alter table public.interested_customers add column if not exists created_by uuid references public.staff (id) on delete set null;
alter table public.messages add column if not exists read_at timestamptz;

create index if not exists messages_thread on public.messages (customer_id, room_id, created_at);
create index if not exists audit_log_created on public.audit_log (created_at desc);
create index if not exists slots_room_start on public.availability_slots (room_id, starts_at);

create table if not exists public.app_meta (
  key text primary key,
  value text,
  updated_at timestamptz not null default now()
);
alter table public.app_meta enable row level security;

-- ---------------------------------------------------------------- khung giờ bị gỡ không đặt được
create or replace function public._assert_slot_bookable(p_slot public.availability_slots, p_now timestamptz)
returns void language plpgsql as $$
declare
  r public.rooms;
begin
  select * into r from public.rooms where id = p_slot.room_id;
  if not found or not r.link_enabled or r.status in ('da_thue', 'dang_sua') then
    raise exception 'ROOM_UNAVAILABLE';
  end if;
  if not p_slot.active then raise exception 'SLOT_NOT_FOUND'; end if;
  if p_slot.starts_at < p_now + interval '4 hours' or p_slot.starts_at > p_now + interval '7 days' then
    raise exception 'SLOT_OUT_OF_WINDOW';
  end if;
end $$;

create or replace function public._audit(p_staff uuid, p_action text, p_entity text, p_id uuid, p_detail jsonb default '{}')
returns void language sql as $$
  insert into public.audit_log (actor_staff_id, action, entity, entity_id, detail)
  values (p_staff, p_action, p_entity, p_id, coalesce(p_detail, '{}'::jsonb));
$$;

-- ---------------------------------------------------------------- gọi nhắc (QL-12)
-- Kết quả: confirmed (khách xác nhận đi), no_answer (không nghe máy), reschedule (khách muốn đổi), cancel (khách huỷ).
create or replace function public.staff_record_call(p_booking uuid, p_staff uuid, p_result text, p_now timestamptz default now())
returns public.bookings language plpgsql as $$
declare
  b public.bookings;
begin
  if p_result not in ('confirmed', 'no_answer', 'reschedule', 'cancel') then raise exception 'BAD_INPUT'; end if;
  select * into b from public.bookings where id = p_booking for update;
  if not found then raise exception 'BOOKING_NOT_FOUND'; end if;
  if b.status not in ('confirmed', 'room_held') then raise exception 'NOT_ACTIVE'; end if;
  update public.bookings
     set call_result = p_result,
         call_attempts = call_attempts + case when p_result = 'no_answer' then 1 else 0 end,
         last_call_at = p_now,
         status = case when p_result = 'cancel' then 'cancelled' else status end,
         cancelled_by = case when p_result = 'cancel' then 'staff' else cancelled_by end,
         cancel_reason = case when p_result = 'cancel' then 'Khách báo huỷ qua điện thoại' else cancel_reason end,
         cancelled_late = case when p_result = 'cancel' then (starts_at - p_now < interval '2 hours') else cancelled_late end
   where id = b.id returning * into b;
  perform public._audit(p_staff, 'booking_call', 'booking', b.id, jsonb_build_object('result', p_result, 'attempts', b.call_attempts));
  return b;
end $$;

-- ---------------------------------------------------------------- ghi kết quả buổi xem (QL-13, BR-26)
create or replace function public.staff_record_viewing(p_booking uuid, p_staff uuid, p_result text, p_note text, p_now timestamptz default now())
returns public.bookings language plpgsql as $$
declare
  b public.bookings;
  c public.customers;
begin
  if p_result not in ('liked', 'considering', 'not_liked', 'no_show') then raise exception 'BAD_INPUT'; end if;
  select * into b from public.bookings where id = p_booking for update;
  if not found then raise exception 'BOOKING_NOT_FOUND'; end if;
  if b.status not in ('confirmed', 'room_held') then raise exception 'NOT_ACTIVE'; end if;
  if b.starts_at > p_now + interval '15 minutes' then raise exception 'TOO_EARLY'; end if;
  update public.bookings
     set status = case when p_result = 'no_show' then 'no_show' else 'viewed' end,
         viewing_result = p_result,
         viewing_note = nullif(trim(coalesce(p_note, '')), '')
   where id = b.id returning * into b;
  select * into c from public.customers where id = b.customer_id;
  if p_result = 'no_show' then
    update public.customers set no_show_count = no_show_count + 1 where id = b.customer_id;
  elsif p_result = 'considering' then
    insert into public.interested_customers (customer_id, full_name, phone, room_id, reason, need, last_contact_at, created_by)
    values (c.id, c.full_name, c.phone, b.room_id, 'considering', nullif(trim(coalesce(p_note, '')), ''), p_now, p_staff);
  end if;
  perform public._audit(p_staff, 'booking_viewing', 'booking', b.id, jsonb_build_object('result', p_result));
  return b;
end $$;

-- ---------------------------------------------------------------- quản lý huỷ lịch (QL-14)
create or replace function public.staff_cancel_booking(p_booking uuid, p_staff uuid, p_reason text, p_now timestamptz default now())
returns public.bookings language plpgsql as $$
declare
  b public.bookings;
begin
  select * into b from public.bookings where id = p_booking for update;
  if not found then raise exception 'BOOKING_NOT_FOUND'; end if;
  if b.status not in ('holding', 'confirmed', 'room_held') then raise exception 'NOT_CANCELLABLE'; end if;
  update public.bookings
     set status = 'cancelled', cancelled_by = 'staff',
         cancel_reason = coalesce(nullif(trim(p_reason), ''), 'Quản lý huỷ')
   where id = b.id returning * into b;
  perform public._audit(p_staff, 'booking_cancel', 'booking', b.id, jsonb_build_object('reason', b.cancel_reason));
  return b;
end $$;

-- ---------------------------------------------------------------- chủ nhà duyệt lịch của khách từng vắng mặt (QL-16)
create or replace function public.staff_approve_booking(p_booking uuid, p_staff uuid)
returns public.bookings language plpgsql as $$
declare
  b public.bookings;
begin
  update public.bookings set needs_owner_approval = false
   where id = p_booking and status in ('confirmed', 'room_held') returning * into b;
  if not found then raise exception 'BOOKING_NOT_FOUND'; end if;
  perform public._audit(p_staff, 'booking_approve', 'booking', b.id);
  return b;
end $$;

-- ---------------------------------------------------------------- đặt lịch giúp khách (QL-15)
-- Khách gọi điện / nhắn tin: quản lý nhập họ tên + SĐT. Khách cũ tìm theo SĐT; chưa có thì tạo mới.
create or replace function public.staff_create_booking(
  p_staff uuid, p_slot uuid, p_full_name text, p_phone text, p_note text, p_now timestamptz default now()
) returns uuid language plpgsql as $$
declare
  s public.availability_slots;
  r public.rooms;
  cid uuid;
  ns integer;
  new_id uuid;
begin
  if coalesce(trim(p_full_name), '') = '' then raise exception 'NAME_REQUIRED'; end if;
  if coalesce(p_phone, '') !~ '^(\+84|0)[0-9]{9,10}$' then raise exception 'PHONE_INVALID'; end if;
  select * into s from public.availability_slots where id = p_slot;
  if not found or not s.active then raise exception 'SLOT_NOT_FOUND'; end if;
  select * into r from public.rooms where id = s.room_id;
  if r.status in ('da_thue', 'dang_sua') then raise exception 'ROOM_UNAVAILABLE'; end if;
  if s.starts_at <= p_now then raise exception 'SLOT_OUT_OF_WINDOW'; end if;
  perform public.release_expired_holds(p_now);
  select id, no_show_count into cid, ns from public.customers where phone = p_phone order by created_at limit 1;
  if cid is null then
    insert into public.customers (full_name, phone) values (trim(p_full_name), p_phone) returning id, no_show_count into cid, ns;
  end if;
  begin
    insert into public.bookings (room_id, slot_id, customer_id, starts_at, ends_at, status, source, created_by_staff_id, note, needs_owner_approval)
    values (s.room_id, s.id, cid, s.starts_at, s.ends_at, 'confirmed', 'staff', p_staff, nullif(trim(coalesce(p_note, '')), ''), ns > 0)
    returning id into new_id;
  exception when unique_violation then
    if exists (select 1 from public.bookings where slot_id = s.id and status in ('holding', 'confirmed', 'room_held')) then
      raise exception 'SLOT_TAKEN';
    end if;
    raise exception 'ALREADY_BOOKED_ROOM';
  end;
  perform public._audit(p_staff, 'booking_create_for_customer', 'booking', new_id, jsonb_build_object('phone', p_phone));
  return new_id;
end $$;

-- ---------------------------------------------------------------- trạng thái phòng (QL-20..23)
-- Đánh dấu đã thuê: tắt đường dẫn, huỷ các lịch sắp tới (trả về danh sách lịch bị huỷ để báo khách).
create or replace function public.staff_set_room_status(
  p_room uuid, p_staff uuid, p_status text, p_held_until date, p_now timestamptz default now()
) returns setof public.bookings language plpgsql as $$
declare
  old_status text;
begin
  if p_status not in ('trong', 'dang_giu', 'da_thue', 'dang_sua') then raise exception 'BAD_INPUT'; end if;
  if p_status = 'dang_giu' and p_held_until is null then raise exception 'HELD_UNTIL_REQUIRED'; end if;
  select status into old_status from public.rooms where id = p_room for update;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  update public.rooms
     set status = p_status,
         held_until = case when p_status = 'dang_giu' then p_held_until else null end,
         link_enabled = case when p_status = 'da_thue' then false when p_status = 'trong' then true else link_enabled end
   where id = p_room;
  perform public._audit(p_staff, 'room_status', 'room', p_room,
    jsonb_build_object('from', old_status, 'to', p_status, 'held_until', p_held_until));
  if p_status in ('da_thue', 'dang_sua') then
    return query
      update public.bookings
         set status = 'cancelled', cancelled_by = 'staff',
             cancel_reason = case when p_status = 'da_thue' then 'Phòng đã cho thuê' else 'Phòng tạm ngừng để sửa chữa' end
       where room_id = p_room and status in ('holding', 'confirmed', 'room_held') and starts_at > p_now
      returning *;
  end if;
end $$;

-- ---------------------------------------------------------------- lịch rảnh (QL-05)
-- Thêm nhiều khung giờ một lúc; giờ đã có thì bật lại (nếu đang bị gỡ).
create or replace function public.staff_add_slots(p_room uuid, p_staff uuid, p_starts timestamptz[], p_now timestamptz default now())
returns integer language plpgsql as $$
declare
  n integer := 0;
  t timestamptz;
begin
  foreach t in array p_starts loop
    continue when t <= p_now;
    insert into public.availability_slots (room_id, starts_at, ends_at, created_by)
    values (p_room, t, t + interval '60 minutes', p_staff)
    on conflict (room_id, starts_at) do update set active = true where public.availability_slots.active = false;
    if found then n := n + 1; end if;
  end loop;
  if n > 0 then perform public._audit(p_staff, 'slots_add', 'room', p_room, jsonb_build_object('count', n)); end if;
  return n;
end $$;

-- Gỡ khung giờ: không gỡ được khi đang có lịch hiệu lực. Có lịch sử thì ẩn, chưa có thì xoá hẳn.
create or replace function public.staff_remove_slot(p_slot uuid, p_staff uuid)
returns void language plpgsql as $$
declare
  s public.availability_slots;
begin
  select * into s from public.availability_slots where id = p_slot for update;
  if not found then raise exception 'SLOT_NOT_FOUND'; end if;
  if exists (select 1 from public.bookings where slot_id = s.id and status in ('holding', 'confirmed', 'room_held')) then
    raise exception 'SLOT_HAS_BOOKING';
  end if;
  if exists (select 1 from public.bookings where slot_id = s.id) then
    update public.availability_slots set active = false where id = s.id;
  else
    delete from public.availability_slots where id = s.id;
  end if;
  perform public._audit(p_staff, 'slot_remove', 'room', s.room_id, jsonb_build_object('starts_at', s.starts_at));
end $$;

-- ---------------------------------------------------------------- việc tự động định kỳ (đợt 5)
-- 1) nhả giữ chỗ quá 15 phút; 2) khách không nghe máy 3 lần → sau giờ xem 15 phút tự ghi vắng mặt;
-- 3) xoá dữ liệu quá 12 tháng (lịch, tin nhắn, mã đăng nhập, phiên cũ).
create or replace function public.run_maintenance(p_now timestamptz default now())
returns jsonb language plpgsql as $$
declare
  released integer;
  noshow integer := 0;
  purged integer;
  r record;
begin
  released := public.release_expired_holds(p_now);
  for r in
    update public.bookings
       set status = 'no_show', viewing_result = 'no_show', viewing_note = 'Tự động: không nghe máy 3 lần'
     where status = 'confirmed' and call_attempts >= 3 and call_result = 'no_answer'
       and starts_at + interval '15 minutes' <= p_now
    returning customer_id, id
  loop
    update public.customers set no_show_count = no_show_count + 1 where id = r.customer_id;
    perform public._audit(null, 'booking_auto_no_show', 'booking', r.id);
    noshow := noshow + 1;
  end loop;
  delete from public.messages where created_at < p_now - interval '12 months';
  delete from public.bookings where starts_at < p_now - interval '12 months';
  get diagnostics purged = row_count;
  delete from public.availability_slots s where s.starts_at < p_now - interval '12 months'
     and not exists (select 1 from public.bookings b where b.slot_id = s.id);
  delete from public.staff_login_challenges where created_at < p_now - interval '7 days';
  delete from public.staff_sessions where expires_at < p_now - interval '30 days';
  delete from public.audit_log where created_at < p_now - interval '12 months';
  return jsonb_build_object('released', released, 'no_show', noshow, 'purged_bookings', purged);
end $$;

-- ---------------------------------------------------------------- khoá quyền gọi hàm
do $$
declare f text;
begin
  foreach f in array array[
    'public._audit(uuid, text, text, uuid, jsonb)',
    'public.staff_record_call(uuid, uuid, text, timestamptz)',
    'public.staff_record_viewing(uuid, uuid, text, text, timestamptz)',
    'public.staff_cancel_booking(uuid, uuid, text, timestamptz)',
    'public.staff_approve_booking(uuid, uuid)',
    'public.staff_create_booking(uuid, uuid, text, text, text, timestamptz)',
    'public.staff_set_room_status(uuid, uuid, text, date, timestamptz)',
    'public.staff_add_slots(uuid, uuid, timestamptz[], timestamptz)',
    'public.staff_remove_slot(uuid, uuid)',
    'public.run_maintenance(timestamptz)'
  ] loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
end $$;

insert into public.app_meta (key, value) values ('schema_version', '3')
on conflict (key) do update set value = excluded.value, updated_at = now();

-- ===== supabase/migrations/20261130000004_room_hold.sql =====
-- Nhà 28 · Phòng "đang giữ" có hiệu lực thật (BR-29, QL-23).
-- Trong thời gian giữ (tới hết ngày held_until, giờ Việt Nam):
--   * khách không đặt được giờ xem rơi vào thời gian giữ (ROOM_HELD);
--   * lịch đã chốt trong thời gian giữ chuyển sang 'room_held' (tạm hoãn) và khách được báo.
-- Khi phòng trở lại "còn trống" (hoặc rút ngắn thời gian giữ), lịch tạm hoãn còn ở tương lai được khôi phục.
-- Chạy được nhiều lần.

create or replace function public._slot_in_hold(p_room public.rooms, p_starts timestamptz)
returns boolean language sql stable as $$
  select p_room.status = 'dang_giu' and p_room.held_until is not null
     and (p_starts at time zone 'Asia/Ho_Chi_Minh')::date <= p_room.held_until;
$$;

create or replace function public._assert_slot_bookable(p_slot public.availability_slots, p_now timestamptz)
returns void language plpgsql as $$
declare
  r public.rooms;
begin
  select * into r from public.rooms where id = p_slot.room_id;
  if not found or not r.link_enabled or r.status in ('da_thue', 'dang_sua') then
    raise exception 'ROOM_UNAVAILABLE';
  end if;
  if not p_slot.active then raise exception 'SLOT_NOT_FOUND'; end if;
  if public._slot_in_hold(r, p_slot.starts_at) then raise exception 'ROOM_HELD'; end if;
  if p_slot.starts_at < p_now + interval '4 hours' or p_slot.starts_at > p_now + interval '7 days' then
    raise exception 'SLOT_OUT_OF_WINDOW';
  end if;
end $$;

-- Đồng bộ lịch của một phòng với thời gian giữ hiện tại. Trả về các lịch vừa đổi trạng thái
-- (status mới = 'room_held' là vừa tạm hoãn, 'confirmed' là vừa khôi phục) để máy chủ email báo khách.
create or replace function public._sync_room_hold(p_room uuid, p_now timestamptz)
returns setof public.bookings language plpgsql as $$
declare
  r public.rooms;
begin
  select * into r from public.rooms where id = p_room;
  return query
    update public.bookings b
       set status = 'room_held'
     where b.room_id = p_room and b.status = 'confirmed' and b.starts_at > p_now
       and public._slot_in_hold(r, b.starts_at)
    returning b.*;
  return query
    update public.bookings b
       set status = 'confirmed'
     where b.room_id = p_room and b.status = 'room_held' and b.starts_at > p_now
       and not public._slot_in_hold(r, b.starts_at)
    returning b.*;
end $$;

create or replace function public.staff_set_room_status(
  p_room uuid, p_staff uuid, p_status text, p_held_until date, p_now timestamptz default now()
) returns setof public.bookings language plpgsql as $$
declare
  old_status text;
begin
  if p_status not in ('trong', 'dang_giu', 'da_thue', 'dang_sua') then raise exception 'BAD_INPUT'; end if;
  if p_status = 'dang_giu' and p_held_until is null then raise exception 'HELD_UNTIL_REQUIRED'; end if;
  if p_status = 'dang_giu' and p_held_until < (p_now at time zone 'Asia/Ho_Chi_Minh')::date then raise exception 'HELD_UNTIL_PAST'; end if;
  select status into old_status from public.rooms where id = p_room for update;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  update public.rooms
     set status = p_status,
         held_until = case when p_status = 'dang_giu' then p_held_until else null end,
         link_enabled = case when p_status = 'da_thue' then false when p_status = 'trong' then true else link_enabled end
   where id = p_room;
  perform public._audit(p_staff, 'room_status', 'room', p_room,
    jsonb_build_object('from', old_status, 'to', p_status, 'held_until', p_held_until));
  if p_status in ('da_thue', 'dang_sua') then
    return query
      update public.bookings
         set status = 'cancelled', cancelled_by = 'staff',
             cancel_reason = case when p_status = 'da_thue' then 'Phòng đã cho thuê' else 'Phòng tạm ngừng để sửa chữa' end
       where room_id = p_room and status in ('holding', 'confirmed', 'room_held') and starts_at > p_now
      returning *;
  else
    return query select * from public._sync_room_hold(p_room, p_now);
  end if;
end $$;

-- Hết thời gian giữ mà chủ nhà chưa đổi trạng thái: tự về "còn trống" và khôi phục lịch (chạy trong run_maintenance).
create or replace function public.release_expired_room_holds(p_now timestamptz default now())
returns integer language plpgsql as $$
declare
  n integer := 0;
  rid uuid;
begin
  for rid in
    update public.rooms set status = 'trong', held_until = null
     where status = 'dang_giu' and held_until < (p_now at time zone 'Asia/Ho_Chi_Minh')::date
    returning id
  loop
    perform public._sync_room_hold(rid, p_now);
    perform public._audit(null, 'room_hold_expired', 'room', rid);
    n := n + 1;
  end loop;
  return n;
end $$;

create or replace function public.run_maintenance(p_now timestamptz default now())
returns jsonb language plpgsql as $$
declare
  released integer;
  holds integer;
  noshow integer := 0;
  purged integer;
  r record;
begin
  released := public.release_expired_holds(p_now);
  holds := public.release_expired_room_holds(p_now);
  for r in
    update public.bookings
       set status = 'no_show', viewing_result = 'no_show', viewing_note = 'Tự động: không nghe máy 3 lần'
     where status = 'confirmed' and call_attempts >= 3 and call_result = 'no_answer'
       and starts_at + interval '15 minutes' <= p_now
    returning customer_id, id
  loop
    update public.customers set no_show_count = no_show_count + 1 where id = r.customer_id;
    perform public._audit(null, 'booking_auto_no_show', 'booking', r.id);
    noshow := noshow + 1;
  end loop;
  delete from public.messages where created_at < p_now - interval '12 months';
  delete from public.bookings where starts_at < p_now - interval '12 months';
  get diagnostics purged = row_count;
  delete from public.availability_slots s where s.starts_at < p_now - interval '12 months'
     and not exists (select 1 from public.bookings b where b.slot_id = s.id);
  delete from public.staff_login_challenges where created_at < p_now - interval '7 days';
  delete from public.staff_sessions where expires_at < p_now - interval '30 days';
  delete from public.audit_log where created_at < p_now - interval '12 months';
  return jsonb_build_object('released', released, 'room_holds_ended', holds, 'no_show', noshow, 'purged_bookings', purged);
end $$;

-- Ảnh phòng: đổi thứ tự / chọn ảnh bìa (ảnh có sort nhỏ nhất là ảnh bìa).
create or replace function public.staff_reorder_photos(p_room uuid, p_staff uuid, p_ids uuid[])
returns void language plpgsql as $$
declare
  i integer;
begin
  for i in 1 .. coalesce(array_length(p_ids, 1), 0) loop
    update public.room_photos set sort = i where id = p_ids[i] and room_id = p_room;
  end loop;
  perform public._audit(p_staff, 'room_photos_reorder', 'room', p_room);
end $$;

do $$
declare f text;
begin
  foreach f in array array[
    'public._slot_in_hold(public.rooms, timestamptz)',
    'public._sync_room_hold(uuid, timestamptz)',
    'public.release_expired_room_holds(timestamptz)',
    'public.staff_reorder_photos(uuid, uuid, uuid[])',
    'public.staff_set_room_status(uuid, uuid, text, date, timestamptz)',
    'public.run_maintenance(timestamptz)'
  ] loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
end $$;

-- Áp dụng ngay cho các phòng đang giữ hiện tại.
do $$
declare rid uuid;
begin
  for rid in select id from public.rooms where status = 'dang_giu' loop
    perform public._sync_room_hold(rid, now());
  end loop;
end $$;

insert into public.app_meta (key, value) values ('schema_version', '4')
on conflict (key) do update set value = excluded.value, updated_at = now();

-- ===== supabase/migrations/20261201000005_favorites.sql =====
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

-- ===== supabase/migrations/20261201000006_followup.sql =====
-- Nhà 28 · Lịch bị huỷ / tạm hoãn vì đổi trạng thái phòng: quản lý phải báo khách và đánh dấu "đã báo".
-- Chạy được nhiều lần.
alter table public.bookings add column if not exists followup_done_at timestamptz;
alter table public.bookings add column if not exists followup_by uuid references public.staff (id) on delete set null;
alter table public.bookings add column if not exists cancel_kind text;  -- 'room_rented' | 'room_repair' | null

-- Ghi rõ loại huỷ để lọc chắc chắn (không dựa vào câu chữ lý do).
update public.bookings set cancel_kind = case cancel_reason when 'Phòng đã cho thuê' then 'room_rented' when 'Phòng tạm ngừng để sửa chữa' then 'room_repair' end
 where cancel_kind is null and cancel_reason in ('Phòng đã cho thuê', 'Phòng tạm ngừng để sửa chữa');

create index if not exists bookings_followup on public.bookings (room_id) where followup_done_at is null and (cancel_kind is not null or status = 'room_held');

create or replace function public.staff_set_room_status(
  p_room uuid, p_staff uuid, p_status text, p_held_until date, p_now timestamptz default now()
) returns setof public.bookings language plpgsql as $$
declare
  old_status text;
  changed_ids uuid[];
begin
  if p_status not in ('trong', 'dang_giu', 'da_thue', 'dang_sua') then raise exception 'BAD_INPUT'; end if;
  if p_status = 'dang_giu' and p_held_until is null then raise exception 'HELD_UNTIL_REQUIRED'; end if;
  if p_status = 'dang_giu' and p_held_until < (p_now at time zone 'Asia/Ho_Chi_Minh')::date then raise exception 'HELD_UNTIL_PAST'; end if;
  select status into old_status from public.rooms where id = p_room for update;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  update public.rooms
     set status = p_status,
         held_until = case when p_status = 'dang_giu' then p_held_until else null end,
         link_enabled = case when p_status = 'da_thue' then false when p_status = 'trong' then true else link_enabled end
   where id = p_room;
  perform public._audit(p_staff, 'room_status', 'room', p_room,
    jsonb_build_object('from', old_status, 'to', p_status, 'held_until', p_held_until));
  if p_status in ('da_thue', 'dang_sua') then
    return query
      update public.bookings
         set status = 'cancelled', cancelled_by = 'staff',
             cancel_kind = case when p_status = 'da_thue' then 'room_rented' else 'room_repair' end,
             cancel_reason = case when p_status = 'da_thue' then 'Phòng đã cho thuê' else 'Phòng tạm ngừng để sửa chữa' end,
             followup_done_at = null
       where room_id = p_room and status in ('holding', 'confirmed', 'room_held') and starts_at > p_now
      returning *;
  else
    -- Khôi phục lịch tạm hoãn: không cần báo nữa (email "đã khôi phục" tự gửi); lịch vừa tạm hoãn: cần báo.
    select coalesce(array_agg(id), '{}') into changed_ids from public._sync_room_hold(p_room, p_now);
    update public.bookings set followup_done_at = null where id = any(changed_ids) and status = 'room_held';
    return query select * from public.bookings where id = any(changed_ids);
  end if;
end $$;

-- Quản lý đánh dấu đã báo khách (gọi / Zalo / nhắn tin).
create or replace function public.staff_mark_followup(p_booking uuid, p_staff uuid, p_now timestamptz default now())
returns public.bookings language plpgsql as $$
declare
  b public.bookings;
begin
  update public.bookings set followup_done_at = p_now, followup_by = p_staff
   where id = p_booking and (cancel_kind is not null or status = 'room_held')
  returning * into b;
  if not found then raise exception 'BOOKING_NOT_FOUND'; end if;
  perform public._audit(p_staff, 'booking_followup', 'booking', b.id);
  return b;
end $$;

revoke execute on function public.staff_mark_followup(uuid, uuid, timestamptz) from public, anon, authenticated;
revoke execute on function public.staff_set_room_status(uuid, uuid, text, date, timestamptz) from public, anon, authenticated;

insert into public.app_meta (key, value) values ('schema_version', '6')
on conflict (key) do update set value = excluded.value, updated_at = now();

-- ===== supabase/migrations/20261202000007_noshow_approval.sql =====
-- Nhà 28 · BR-26: khách từng vắng mặt → lịch phải chờ chủ nhà xác nhận, KỂ CẢ khi đổi lịch
-- và với các lịch đã đặt từ trước lần vắng mặt. Chạy được nhiều lần.

-- Đánh dấu chờ duyệt cho mọi lịch sắp tới còn hiệu lực của khách (gọi khi khách vừa bị ghi vắng mặt).
create or replace function public._flag_customer_future(p_customer uuid, p_now timestamptz)
returns integer language plpgsql as $$
declare n integer;
begin
  update public.bookings set needs_owner_approval = true
   where customer_id = p_customer and status in ('confirmed', 'room_held') and starts_at > p_now and not needs_owner_approval;
  get diagnostics n = row_count;
  return n;
end $$;

create or replace function public.reschedule_booking(p_booking uuid, p_customer uuid, p_new_slot uuid, p_now timestamptz default now())
returns uuid language plpgsql as $$
declare
  b public.bookings;
  s public.availability_slots;
  ns integer;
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
  select no_show_count into ns from public.customers where id = b.customer_id;
  update public.bookings set status = 'cancelled', cancelled_by = 'customer', cancel_reason = 'Đổi lịch' where id = b.id;
  begin
    insert into public.bookings (room_id, slot_id, customer_id, starts_at, ends_at, status, source, note,
                                 needs_owner_approval, reschedule_count, created_by_staff_id)
    values (b.room_id, s.id, b.customer_id, s.starts_at, s.ends_at, 'confirmed', b.source, b.note,
            b.needs_owner_approval or ns > 0,   -- kiểm tra lại số lần vắng mặt tại thời điểm đổi
            b.reschedule_count + 1, b.created_by_staff_id)
    returning id into new_id;
  exception when unique_violation then
    raise exception 'SLOT_TAKEN';
  end;
  return new_id;
end $$;

create or replace function public.staff_record_viewing(p_booking uuid, p_staff uuid, p_result text, p_note text, p_now timestamptz default now())
returns public.bookings language plpgsql as $$
declare
  b public.bookings;
  c public.customers;
begin
  if p_result not in ('liked', 'considering', 'not_liked', 'no_show') then raise exception 'BAD_INPUT'; end if;
  select * into b from public.bookings where id = p_booking for update;
  if not found then raise exception 'BOOKING_NOT_FOUND'; end if;
  if b.status not in ('confirmed', 'room_held') then raise exception 'NOT_ACTIVE'; end if;
  if b.starts_at > p_now + interval '15 minutes' then raise exception 'TOO_EARLY'; end if;
  update public.bookings
     set status = case when p_result = 'no_show' then 'no_show' else 'viewed' end,
         viewing_result = p_result,
         viewing_note = nullif(trim(coalesce(p_note, '')), '')
   where id = b.id returning * into b;
  select * into c from public.customers where id = b.customer_id;
  if p_result = 'no_show' then
    update public.customers set no_show_count = no_show_count + 1 where id = b.customer_id;
    perform public._flag_customer_future(b.customer_id, p_now);
  elsif p_result = 'considering' then
    insert into public.interested_customers (customer_id, full_name, phone, room_id, reason, need, last_contact_at, created_by)
    values (c.id, c.full_name, c.phone, b.room_id, 'considering', nullif(trim(coalesce(p_note, '')), ''), p_now, p_staff);
  end if;
  perform public._audit(p_staff, 'booking_viewing', 'booking', b.id, jsonb_build_object('result', p_result));
  return b;
end $$;

create or replace function public.run_maintenance(p_now timestamptz default now())
returns jsonb language plpgsql as $$
declare
  released integer;
  holds integer;
  noshow integer := 0;
  purged integer;
  r record;
begin
  released := public.release_expired_holds(p_now);
  holds := public.release_expired_room_holds(p_now);
  for r in
    update public.bookings
       set status = 'no_show', viewing_result = 'no_show', viewing_note = 'Tự động: không nghe máy 3 lần'
     where status = 'confirmed' and call_attempts >= 3 and call_result = 'no_answer'
       and starts_at + interval '15 minutes' <= p_now
    returning customer_id, id
  loop
    update public.customers set no_show_count = no_show_count + 1 where id = r.customer_id;
    perform public._flag_customer_future(r.customer_id, p_now);
    perform public._audit(null, 'booking_auto_no_show', 'booking', r.id);
    noshow := noshow + 1;
  end loop;
  delete from public.messages where created_at < p_now - interval '12 months';
  delete from public.bookings where starts_at < p_now - interval '12 months';
  get diagnostics purged = row_count;
  delete from public.availability_slots s where s.starts_at < p_now - interval '12 months'
     and not exists (select 1 from public.bookings b where b.slot_id = s.id);
  delete from public.staff_login_challenges where created_at < p_now - interval '7 days';
  delete from public.staff_sessions where expires_at < p_now - interval '30 days';
  delete from public.audit_log where created_at < p_now - interval '12 months';
  return jsonb_build_object('released', released, 'room_holds_ended', holds, 'no_show', noshow, 'purged_bookings', purged);
end $$;

revoke execute on function public._flag_customer_future(uuid, timestamptz) from public, anon, authenticated;
revoke execute on function public.reschedule_booking(uuid, uuid, uuid, timestamptz) from public, anon, authenticated;
revoke execute on function public.staff_record_viewing(uuid, uuid, text, text, timestamptz) from public, anon, authenticated;
revoke execute on function public.run_maintenance(timestamptz) from public, anon, authenticated;

-- Sửa dữ liệu hiện có: lịch sắp tới của khách từng vắng mặt mà chưa chờ duyệt.
update public.bookings b set needs_owner_approval = true
  from public.customers c
 where c.id = b.customer_id and c.no_show_count > 0
   and b.status in ('confirmed', 'room_held') and b.starts_at > now() and not b.needs_owner_approval;

insert into public.app_meta (key, value) values ('schema_version', '7')
on conflict (key) do update set value = excluded.value, updated_at = now();

-- ===== supabase/migrations/20261204000008_approval_deadline.sql =====
-- Nhà 28 · Hạn chủ nhà xác nhận lịch của khách từng vắng mặt (2 giờ trong khung 08:00–21:00). Chạy được nhiều lần.
alter table public.bookings add column if not exists approval_reminded_at timestamptz;
insert into public.app_meta (key, value) values ('schema_version', '8')
on conflict (key) do update set value = excluded.value, updated_at = now();

-- ===== supabase/migrations/20261204000009_phone_login.sql =====
-- Nhà 28 · Khách đăng nhập bằng số điện thoại (OTP SMS / sau này ZNS). Chạy được nhiều lần.
alter table public.customers add column if not exists phone_verified boolean not null default false;
create index if not exists customers_phone on public.customers (phone);
insert into public.app_meta (key, value) values ('schema_version', '9')
on conflict (key) do update set value = excluded.value, updated_at = now();

-- ===== supabase/migrations/20261204000010_telegram_login.sql =====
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

-- ===== supabase/migrations/20261207000011_building.sql =====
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

-- ===== supabase/migrations/20261208000012_building_about.sql =====
-- Nhà 28 · Trang chủ: đoạn giới thiệu tòa nhà và danh sách địa điểm xung quanh. Chạy được nhiều lần.

alter table public.building add column if not exists description text;
alter table public.building add column if not exists nearby jsonb not null default '[]'::jsonb;  -- [{ "name": "Chợ Bình Trưng", "note": "3 phút" }]

do $$ begin
  alter table public.building add constraint building_description_len check (description is null or char_length(description) <= 600);
exception when duplicate_object then null; end $$;

insert into public.app_meta (key, value) values ('schema_version', '12')
on conflict (key) do update set value = excluded.value, updated_at = now();

-- ===== supabase/migrations/20261210000013_attribution.sql =====
-- Nhà 28 · Nguồn khách: lịch hẹn ghi lại khách đến từ đâu (quảng cáo, nhóm Zalo, Chợ Tốt…). Chạy được nhiều lần.
-- attribution = { "last": {s,m,c,n,ref,app,at}, "first": {…} }  — s=utm_source, m=utm_medium, c=utm_campaign,
-- n=utm_content, ref=trang dẫn tới, app=trình duyệt trong ứng dụng (facebook/instagram/zalo/…), at=thời điểm.

alter table public.bookings add column if not exists attribution jsonb;
alter table public.customers add column if not exists first_touch jsonb;
create index if not exists bookings_created_at on public.bookings (created_at desc);

insert into public.app_meta (key, value) values ('schema_version', '13')
on conflict (key) do update set value = excluded.value, updated_at = now();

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
