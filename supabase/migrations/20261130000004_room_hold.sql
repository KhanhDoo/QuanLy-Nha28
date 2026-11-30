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
