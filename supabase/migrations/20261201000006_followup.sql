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
