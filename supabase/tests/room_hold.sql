-- Kiểm thử phòng "đang giữ" (BR-29, QL-23) và sắp xếp ảnh.
\set ON_ERROR_STOP on
begin;
create temp table t_now as select timestamptz '2026-12-01 01:00+00' as now;  -- 08:00 VN, 01/12

insert into public.staff (id, email, role) values ('00000000-0000-0000-0000-0000000000f1', 'chu@x.com', 'owner');
insert into public.rooms (id, slug, name) values ('00000000-0000-0000-0000-0000000000a1', 'p-1', 'Phòng 1');
insert into public.customers (id, full_name, phone) values ('00000000-0000-0000-0000-0000000000c1', 'An', '0912345678');

create function pg_temp.expect_error(sql text, code text) returns void language plpgsql as $$
begin
  execute sql;
  raise exception 'FAIL: mong đợi lỗi %', code;
exception when raise_exception then
  if sqlerrm <> code then raise exception 'FAIL: mong đợi % nhưng nhận %', code, sqlerrm; end if;
end $$;

do $$ declare
  n timestamptz := (select now from t_now);
  st constant uuid := '00000000-0000-0000-0000-0000000000f1';
  room constant uuid := '00000000-0000-0000-0000-0000000000a1';
  b_in uuid; b_out uuid; s_hold uuid; cnt integer; p1 uuid; p2 uuid;
begin
  perform public.staff_add_slots(room, st, array['2026-12-04 08:00+00','2026-12-06 08:00+00','2026-12-05 03:00+00']::timestamptz[], n);
  b_in := public.staff_create_booking(st, (select id from public.availability_slots where starts_at = '2026-12-04 08:00+00'), 'An', '0912345678', null, n);
  b_out := public.staff_create_booking(st, (select id from public.availability_slots where starts_at = '2026-12-06 08:00+00'), 'Bình', '0987654321', null, n);

  -- Giữ phòng tới hết 05/12: lịch 04/12 tạm hoãn, lịch 06/12 giữ nguyên
  perform pg_temp.expect_error(format('select * from public.staff_set_room_status(%L,%L,%L,%L,%L)', room, st, 'dang_giu', '2026-11-30', n), 'HELD_UNTIL_PAST');
  select count(*) into cnt from public.staff_set_room_status(room, st, 'dang_giu', '2026-12-05', n) x where x.status = 'room_held';
  if cnt <> 1 then raise exception 'FAIL: tạm hoãn % lịch, mong đợi 1', cnt; end if;
  if (select status from public.bookings where id = b_in) <> 'room_held' then raise exception 'FAIL: lịch trong thời gian giữ chưa tạm hoãn'; end if;
  if (select status from public.bookings where id = b_out) <> 'confirmed' then raise exception 'FAIL: lịch sau thời gian giữ bị đổi'; end if;
  raise notice 'OK  BR-29 giữ phòng: lịch trong thời gian giữ tạm hoãn, lịch sau đó giữ nguyên';

  -- Khách không đặt được giờ trong thời gian giữ (05/12 10:00 VN)
  select id into s_hold from public.availability_slots where starts_at = '2026-12-05 03:00+00';
  perform pg_temp.expect_error(format('select public.hold_slot(%L,%L,%L)', '00000000-0000-0000-0000-0000000000c1', s_hold, n), 'ROOM_HELD');
  raise notice 'OK  BR-29 khách không đặt được giờ trong thời gian giữ';

  -- Trở lại còn trống: khôi phục
  select count(*) into cnt from public.staff_set_room_status(room, st, 'trong', null, n) x where x.status = 'confirmed';
  if cnt <> 1 or (select status from public.bookings where id = b_in) <> 'confirmed' then raise exception 'FAIL: chưa khôi phục lịch'; end if;
  raise notice 'OK  phòng trống lại: lịch tạm hoãn được khôi phục';

  -- Hết hạn giữ: tự về còn trống
  perform public.staff_set_room_status(room, st, 'dang_giu', '2026-12-05', n);
  perform public.run_maintenance('2026-12-06 00:00+00');  -- 07:00 VN ngày 06/12
  if (select status from public.rooms where id = room) <> 'trong' then raise exception 'FAIL: chưa tự hết giữ'; end if;
  if (select status from public.bookings where id = b_out) <> 'confirmed' then raise exception 'FAIL: lịch 06/12 bị ảnh hưởng'; end if;
  raise notice 'OK  hết ngày giữ: phòng tự về còn trống';

  -- Ảnh: đổi thứ tự, ảnh bìa là ảnh đầu
  insert into public.room_photos (id, room_id, storage_path, sort) values
    ('00000000-0000-0000-0000-0000000000e1', room, 'a.jpg', 1), ('00000000-0000-0000-0000-0000000000e2', room, 'b.jpg', 2);
  perform public.staff_reorder_photos(room, st, array['00000000-0000-0000-0000-0000000000e2','00000000-0000-0000-0000-0000000000e1']::uuid[]);
  if (select storage_path from public.room_photos where room_id = room order by sort limit 1) <> 'b.jpg' then raise exception 'FAIL: đổi ảnh bìa'; end if;
  raise notice 'OK  đổi thứ tự ảnh / chọn ảnh bìa';
end $$;
rollback;

-- Lịch bị huỷ vì phòng đã thuê: còn trong danh sách "cần báo khách" tới khi quản lý đánh dấu đã báo.
begin;
insert into public.staff (id, email, role) values ('00000000-0000-0000-0000-0000000000f1', 'chu@x.com', 'owner');
insert into public.rooms (id, slug, name) values ('00000000-0000-0000-0000-0000000000a1', 'p-1', 'Phòng 1');
do $$ declare
  n timestamptz := '2026-12-01 01:00+00';
  st constant uuid := '00000000-0000-0000-0000-0000000000f1';
  room constant uuid := '00000000-0000-0000-0000-0000000000a1';
  b1 uuid; b2 uuid; cnt integer;
begin
  perform public.staff_add_slots(room, st, array['2026-12-02 03:00+00','2026-12-03 03:00+00']::timestamptz[], n);
  b1 := public.staff_create_booking(st, (select id from public.availability_slots where starts_at = '2026-12-02 03:00+00'), 'An', '0912345678', null, n);
  b2 := public.staff_create_booking(st, (select id from public.availability_slots where starts_at = '2026-12-03 03:00+00'), 'Bình', '0987654321', null, n);
  select count(*) into cnt from public.staff_set_room_status(room, st, 'da_thue', null, n) x where x.cancel_kind = 'room_rented' and x.followup_done_at is null;
  if cnt <> 2 then raise exception 'FAIL: % lịch cần báo, mong đợi 2', cnt; end if;
  perform public.staff_mark_followup(b1, st, n);
  select count(*) into cnt from public.bookings where room_id = room and cancel_kind is not null and followup_done_at is null;
  if cnt <> 1 then raise exception 'FAIL: còn % lịch cần báo, mong đợi 1', cnt; end if;
  if (select followup_by from public.bookings where id = b1) <> st then raise exception 'FAIL: chưa ghi người báo'; end if;
  raise notice 'OK  phòng đã thuê: lịch bị huỷ vẫn nằm trong "cần báo khách" tới khi đánh dấu đã báo';
end $$;
rollback;

-- BR-26: khách vắng mặt → lịch đổi sau đó và lịch đã đặt từ trước đều phải chờ chủ nhà duyệt.
begin;
insert into public.staff (id, email, role) values ('00000000-0000-0000-0000-0000000000f1', 'chu@x.com', 'owner');
insert into public.rooms (id, slug, name) values ('00000000-0000-0000-0000-0000000000a1', 'p-1', 'Phòng 1'), ('00000000-0000-0000-0000-0000000000a2', 'p-2', 'Phòng 2');
insert into public.customers (id, full_name, phone) values ('00000000-0000-0000-0000-0000000000c1', 'An', '0912345678');
do $$ declare
  n timestamptz := '2026-12-01 01:00+00';
  st constant uuid := '00000000-0000-0000-0000-0000000000f1';
  cu constant uuid := '00000000-0000-0000-0000-0000000000c1';
  b_view uuid; b_later uuid; b_new uuid; s_new uuid;
begin
  perform public.staff_add_slots('00000000-0000-0000-0000-0000000000a1', st, array['2026-12-01 06:00+00']::timestamptz[], n);
  perform public.staff_add_slots('00000000-0000-0000-0000-0000000000a2', st, array['2026-12-04 03:00+00','2026-12-05 03:00+00']::timestamptz[], n);
  b_view := public.staff_create_booking(st, (select id from public.availability_slots where starts_at = '2026-12-01 06:00+00'), 'An', '0912345678', null, n);
  b_later := public.staff_create_booking(st, (select id from public.availability_slots where starts_at = '2026-12-04 03:00+00'), 'An', '0912345678', null, n);
  if (select needs_owner_approval from public.bookings where id = b_later) then raise exception 'FAIL: chưa vắng mà đã chờ duyệt'; end if;
  -- Khách vắng buổi xem 01/12 → lịch 04/12 (đặt từ trước) chuyển sang chờ duyệt
  perform public.staff_record_viewing(b_view, st, 'no_show', null, '2026-12-01 07:00+00');
  if not (select needs_owner_approval from public.bookings where id = b_later) then raise exception 'FAIL: lịch đặt từ trước chưa chuyển sang chờ duyệt'; end if;
  raise notice 'OK  BR-26 khách vừa vắng mặt: lịch đã đặt từ trước chuyển sang chờ chủ nhà duyệt';
  -- Chủ nhà duyệt lịch 04/12, khách đổi sang 05/12 → vẫn phải chờ duyệt lại
  perform public.staff_approve_booking(b_later, st);
  select id into s_new from public.availability_slots where starts_at = '2026-12-05 03:00+00';
  b_new := public.reschedule_booking(b_later, cu, s_new, '2026-12-01 08:00+00');
  if not (select needs_owner_approval from public.bookings where id = b_new) then raise exception 'FAIL: đổi lịch làm mất chờ duyệt'; end if;
  raise notice 'OK  BR-26 khách từng vắng mặt đổi lịch: lịch mới vẫn chờ chủ nhà duyệt';
end $$;
rollback;
