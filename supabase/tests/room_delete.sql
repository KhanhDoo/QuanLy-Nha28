-- Kiểm thử thứ tự xoá phòng mà trang quản lý dùng: lịch hẹn giữ khoá "restrict" tới giờ rảnh,
-- nên xoá thẳng phòng có lịch hẹn sẽ lỗi; xoá lịch hẹn trước rồi xoá phòng thì được.
\set ON_ERROR_STOP on
begin;
insert into public.staff (id, email, role) values ('00000000-0000-0000-0000-0000000000f1', 'chu@x.com', 'owner');
insert into public.rooms (id, slug, name) values ('00000000-0000-0000-0000-0000000000a1', 'p-1', 'Phòng 1');
do $$ declare
  n timestamptz := timestamptz '2026-12-01 01:00+00';
  st constant uuid := '00000000-0000-0000-0000-0000000000f1';
  room constant uuid := '00000000-0000-0000-0000-0000000000a1';
  failed boolean := false; c uuid;
begin
  perform public.staff_add_slots(room, st, array['2026-12-04 08:00+00']::timestamptz[], n);
  perform public.staff_create_booking(st, (select id from public.availability_slots where room_id = room), 'An', '0912345678', null, n);
  c := (select customer_id from public.bookings where room_id = room);
  begin
    delete from public.rooms where id = room;
  exception when foreign_key_violation then failed := true;
  end;
  if not failed and exists (select 1 from public.rooms where id = room) then raise exception 'FAIL: trạng thái lạ'; end if;
  delete from public.bookings where room_id = room;
  delete from public.rooms where id = room;
  if exists (select 1 from public.availability_slots where room_id = room) then raise exception 'FAIL: giờ rảnh còn sót'; end if;
  if not exists (select 1 from public.customers where id = c) then raise exception 'FAIL: mất khách'; end if;
  raise notice 'OK  xoá phòng: xoá lịch hẹn trước rồi xoá phòng, khách vẫn còn (xoá thẳng lỗi khoá: %)', failed;
end $$;
rollback;
