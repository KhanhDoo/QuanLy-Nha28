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
