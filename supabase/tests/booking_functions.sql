-- Kiểm thử các hàm đặt lịch (BR-09, BR-10, BR-11, BR-17, BR-20, BR-23, BR-24, BR-26).
\set ON_ERROR_STOP on
begin;
-- "Bây giờ" cố định: 2026-12-01 08:00 giờ Việt Nam (01:00 UTC).
create temp table t_now as select timestamptz '2026-12-01 01:00+00' as now;

insert into public.rooms (id, slug, name) values
  ('00000000-0000-0000-0000-0000000000a1', 'phong-302', 'Phòng 302'),
  ('00000000-0000-0000-0000-0000000000a2', 'phong-205', 'Phòng 205');
insert into public.availability_slots (id, room_id, starts_at, ends_at) values
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000a1', '2026-12-01 06:30+00', '2026-12-01 07:30+00'), -- 13:30 hôm nay
  ('00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-0000000000a1', '2026-12-01 08:00+00', '2026-12-01 09:00+00'), -- 15:00 hôm nay
  ('00000000-0000-0000-0000-0000000000b3', '00000000-0000-0000-0000-0000000000a1', '2026-12-01 03:00+00', '2026-12-01 04:00+00'), -- 10:00 hôm nay (< 4 giờ)
  ('00000000-0000-0000-0000-0000000000b4', '00000000-0000-0000-0000-0000000000a1', '2026-12-09 03:00+00', '2026-12-09 04:00+00'), -- quá 7 ngày
  ('00000000-0000-0000-0000-0000000000b5', '00000000-0000-0000-0000-0000000000a1', '2026-12-02 03:00+00', '2026-12-02 04:00+00'), -- mai 10:00
  ('00000000-0000-0000-0000-0000000000b6', '00000000-0000-0000-0000-0000000000a2', '2026-12-02 03:00+00', '2026-12-02 04:00+00');
insert into public.customers (id, email, no_show_count) values
  ('00000000-0000-0000-0000-0000000000c1', 'khach1@gmail.com', 0),
  ('00000000-0000-0000-0000-0000000000c2', 'khach2@gmail.com', 0),
  ('00000000-0000-0000-0000-0000000000c3', 'khach3@gmail.com', 1);

create function pg_temp.expect_error(sql text, code text) returns void language plpgsql as $$
begin
  execute sql;
  raise exception 'FAIL: mong đợi lỗi %', code;
exception when raise_exception then
  if sqlerrm <> code then raise exception 'FAIL: mong đợi % nhưng nhận %', code, sqlerrm; end if;
end $$;

do $$ declare n timestamptz := (select now from t_now); id1 uuid; id2 uuid; b public.bookings; begin
  -- BR-10, BR-11
  perform pg_temp.expect_error(format('select public.hold_slot(%L, %L, %L)', '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b3', n), 'SLOT_OUT_OF_WINDOW');
  perform pg_temp.expect_error(format('select public.hold_slot(%L, %L, %L)', '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b4', n), 'SLOT_OUT_OF_WINDOW');
  raise notice 'OK  BR-10/11 chỉ đặt trước 4 giờ – 7 ngày';

  -- BR-09: khách 1 giữ b1; khách 2 không giữ được b1
  id1 := public.hold_slot('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b1', n);
  perform pg_temp.expect_error(format('select public.hold_slot(%L, %L, %L)', '00000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-0000000000b1', n), 'SLOT_TAKEN');
  raise notice 'OK  BR-09 giờ đang được giữ thì người khác không chọn được';

  -- Khách 1 đổi ý chọn b2: lượt giữ b1 được nhả
  id2 := public.hold_slot('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b2', n);
  if (select status from public.bookings where id = id1) <> 'cancelled' then raise exception 'FAIL: lượt giữ cũ chưa nhả'; end if;
  raise notice 'OK  chọn giờ khác thì nhả lượt giữ cũ';

  -- Quá 15 phút: khách 2 giữ được b2, khách 1 không chốt được nữa
  perform public.hold_slot('00000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-0000000000b2', n + interval '16 minutes');
  perform pg_temp.expect_error(format('select public.confirm_booking(%L, %L, %L, %L, null, %L)', id2, '00000000-0000-0000-0000-0000000000c1', 'An', '0912345678', n + interval '16 minutes'), 'HOLD_EXPIRED');
  raise notice 'OK  BR-09 quá 15 phút thì nhả giờ, không chốt được';

  -- Khách 1 giữ b1 và chốt
  id1 := public.hold_slot('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b1', n);
  perform pg_temp.expect_error(format('select public.confirm_booking(%L, %L, %L, %L, null, %L)', id1, '00000000-0000-0000-0000-0000000000c1', 'An', '12345', n), 'PHONE_INVALID');
  perform pg_temp.expect_error(format('select public.confirm_booking(%L, %L, %L, %L, null, %L)', id1, '00000000-0000-0000-0000-0000000000c2', 'An', '0912345678', n), 'BOOKING_NOT_FOUND');
  b := public.confirm_booking(id1, '00000000-0000-0000-0000-0000000000c1', ' Nguyễn An ', '0912345678', 'Có chỗ để xe không?', n);
  if b.status <> 'confirmed' or b.needs_owner_approval then raise exception 'FAIL: chốt lịch sai'; end if;
  if (select full_name from public.customers where id = '00000000-0000-0000-0000-0000000000c1') <> 'Nguyễn An' then raise exception 'FAIL: chưa lưu họ tên'; end if;
  raise notice 'OK  BR-15/17 chốt lịch, lưu họ tên & SĐT; khách khác không chốt hộ được';

  -- BR-26: khách từng vắng mặt thì cần chủ nhà xác nhận
  b := public.confirm_booking(public.hold_slot('00000000-0000-0000-0000-0000000000c3', '00000000-0000-0000-0000-0000000000b6', n), '00000000-0000-0000-0000-0000000000c3', 'Bình', '0987654321', null, n);
  if not b.needs_owner_approval then raise exception 'FAIL: BR-26'; end if;
  raise notice 'OK  BR-26 khách từng vắng mặt cần chủ nhà xác nhận';

  -- BR-20/24: đổi lịch b1 -> b5 (lần 1), b5 -> b1 (lần 2), lần 3 bị chặn
  id2 := public.reschedule_booking(id1, '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b5', n);
  if (select status from public.bookings where id = id1) <> 'cancelled' then raise exception 'FAIL: lịch cũ chưa huỷ'; end if;
  id1 := public.reschedule_booking(id2, '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b1', n);
  perform pg_temp.expect_error(format('select public.reschedule_booking(%L, %L, %L, %L)', id1, '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b5', n), 'RESCHEDULE_LIMIT');
  raise notice 'OK  BR-24 đổi lịch tối đa 2 lần';
end $$;

-- Đổi sang giờ đã có người giữ: lịch cũ vẫn còn nguyên
do $$ declare n timestamptz := (select now from t_now); b1 uuid; keep uuid; begin
  update public.bookings set status = 'cancelled' where customer_id = '00000000-0000-0000-0000-0000000000c2';
  b1 := (public.confirm_booking(public.hold_slot('00000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-0000000000b2', n), '00000000-0000-0000-0000-0000000000c2', 'Chi', '0900000000', null, n)).id;
  keep := (select id from public.bookings where customer_id = '00000000-0000-0000-0000-0000000000c1' and status = 'confirmed' and room_id = '00000000-0000-0000-0000-0000000000a1');
  update public.bookings set reschedule_count = 0 where id = keep;
  perform pg_temp.expect_error(format('select public.reschedule_booking(%L, %L, %L, %L)', keep, '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b2', n), 'SLOT_TAKEN');
  if (select status from public.bookings where id = keep) <> 'confirmed' then raise exception 'FAIL: lịch cũ bị mất'; end if;
  raise notice 'OK  BR-20 đổi không thành thì lịch cũ vẫn giữ';

  -- BR-20: còn dưới 2 giờ thì không đổi được; BR-23: huỷ muộn
  perform pg_temp.expect_error(format('select public.reschedule_booking(%L, %L, %L, %L)', keep, '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b5', timestamptz '2026-12-01 05:00+00'), 'TOO_LATE');
  if not (public.cancel_booking(keep, '00000000-0000-0000-0000-0000000000c1', 'Bận đột xuất', timestamptz '2026-12-01 05:00+00')).cancelled_late then raise exception 'FAIL: BR-23'; end if;
  if (public.cancel_booking(b1, '00000000-0000-0000-0000-0000000000c2', '', n)).cancelled_late then raise exception 'FAIL: huỷ sớm bị ghi muộn'; end if;
  raise notice 'OK  BR-20/23 dưới 2 giờ không đổi được; huỷ muộn được ghi lại';
end $$;

-- Phòng đã thuê / tắt đường dẫn thì không đặt được
do $$ begin
  update public.rooms set link_enabled = false where id = '00000000-0000-0000-0000-0000000000a2';
  perform pg_temp.expect_error(format('select public.hold_slot(%L, %L, %L)', '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b6', (select now from t_now)), 'ROOM_UNAVAILABLE');
  raise notice 'OK  BR-14 đường dẫn đã tắt thì không đặt được';
end $$;

rollback;
