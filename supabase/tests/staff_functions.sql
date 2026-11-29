-- Kiểm thử thao tác phía quản lý và việc tự động (đợt 3, 5).
\set ON_ERROR_STOP on
begin;
create temp table t_now as select timestamptz '2026-12-01 01:00+00' as now;  -- 08:00 VN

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
  k integer; s1 uuid; s2 uuid; s3 uuid; b1 uuid; b2 uuid; b public.bookings; cnt integer;
begin
  -- Thêm khung giờ: bỏ giờ đã qua, giờ trùng không thêm lần 2
  k := public.staff_add_slots(room, st, array['2026-12-01 06:00+00','2026-12-01 08:00+00','2026-11-30 06:00+00','2026-12-02 03:00+00']::timestamptz[], n);
  if k <> 3 then raise exception 'FAIL: thêm % khung, mong đợi 3', k; end if;
  k := public.staff_add_slots(room, st, array['2026-12-01 06:00+00']::timestamptz[], n);
  if k <> 0 then raise exception 'FAIL: thêm trùng'; end if;
  raise notice 'OK  QL-05 thêm nhiều khung giờ, bỏ giờ đã qua và giờ trùng';
  select id into s1 from public.availability_slots where starts_at = '2026-12-01 06:00+00';
  select id into s2 from public.availability_slots where starts_at = '2026-12-01 08:00+00';
  select id into s3 from public.availability_slots where starts_at = '2026-12-02 03:00+00';

  -- Đặt giúp: khách mới theo SĐT, khách cũ dùng lại hồ sơ
  perform pg_temp.expect_error(format('select public.staff_create_booking(%L,%L,%L,%L,null,%L)', st, s1, 'Bình', '123', n), 'PHONE_INVALID');
  b1 := public.staff_create_booking(st, s1, 'An', '0912345678', 'Gọi trước', n);
  if (select customer_id from public.bookings where id = b1) <> '00000000-0000-0000-0000-0000000000c1' then raise exception 'FAIL: không dùng lại khách cũ'; end if;
  b2 := public.staff_create_booking(st, s2, 'Bình', '0987654321', null, n);
  if (select count(*) from public.customers) <> 2 then raise exception 'FAIL: chưa tạo khách mới'; end if;
  perform pg_temp.expect_error(format('select public.staff_create_booking(%L,%L,%L,%L,null,%L)', st, s1, 'Cường', '0911111111', n), 'SLOT_TAKEN');
  raise notice 'OK  QL-15 đặt giúp theo SĐT, không đặt trùng giờ';

  -- Gỡ khung đang có lịch: bị chặn
  perform pg_temp.expect_error(format('select public.staff_remove_slot(%L,%L)', s1, st), 'SLOT_HAS_BOOKING');
  -- Gỡ khung trống chưa có lịch sử: xoá hẳn
  perform public.staff_remove_slot(s3, st);
  if exists (select 1 from public.availability_slots where id = s3) then raise exception 'FAIL: chưa xoá khung trống'; end if;
  raise notice 'OK  QL-05 không gỡ được giờ đang có lịch';

  -- Gọi nhắc: không nghe máy 3 lần → tự ghi vắng mặt sau giờ xem 15 phút
  perform public.staff_record_call(b1, st, 'no_answer', n);
  perform public.staff_record_call(b1, st, 'no_answer', n);
  b := public.staff_record_call(b1, st, 'no_answer', n);
  if b.call_attempts <> 3 then raise exception 'FAIL: đếm cuộc gọi'; end if;
  perform public.run_maintenance('2026-12-01 06:10+00');
  if (select status from public.bookings where id = b1) <> 'confirmed' then raise exception 'FAIL: ghi vắng mặt quá sớm'; end if;
  perform public.run_maintenance('2026-12-01 06:16+00');
  if (select status from public.bookings where id = b1) <> 'no_show' then raise exception 'FAIL: chưa tự ghi vắng mặt'; end if;
  if (select no_show_count from public.customers where id = '00000000-0000-0000-0000-0000000000c1') <> 1 then raise exception 'FAIL: chưa tăng số lần vắng'; end if;
  raise notice 'OK  không nghe máy 3 lần → sau giờ xem 15 phút tự ghi vắng mặt';

  -- Ghi kết quả xem: chưa tới giờ thì không ghi được; "đang cân nhắc" thêm vào khách quan tâm
  perform pg_temp.expect_error(format('select public.staff_record_viewing(%L,%L,%L,null,%L)', b2, st, 'liked', n), 'TOO_EARLY');
  b := public.staff_record_viewing(b2, st, 'considering', 'Cần hỏi bố mẹ', '2026-12-01 09:00+00');
  if b.status <> 'viewed' then raise exception 'FAIL: trạng thái sau khi xem'; end if;
  if (select count(*) from public.interested_customers where reason = 'considering') <> 1 then raise exception 'FAIL: chưa thêm khách quan tâm'; end if;
  raise notice 'OK  QL-13 ghi kết quả buổi xem, khách cân nhắc vào danh sách quan tâm';

  -- Đánh dấu đã thuê: tắt đường dẫn, huỷ lịch sắp tới, ghi nhật ký
  k := public.staff_add_slots(room, st, array['2026-12-03 03:00+00']::timestamptz[], n);
  b1 := public.staff_create_booking(st, (select id from public.availability_slots where starts_at = '2026-12-03 03:00+00'), 'Dũng', '0900000001', null, n);
  select count(*) into cnt from public.staff_set_room_status(room, st, 'da_thue', null, n);
  if cnt <> 1 then raise exception 'FAIL: huỷ % lịch, mong đợi 1', cnt; end if;
  if (select link_enabled from public.rooms where id = room) then raise exception 'FAIL: chưa tắt đường dẫn'; end if;
  if not exists (select 1 from public.audit_log where action = 'room_status') then raise exception 'FAIL: chưa ghi nhật ký'; end if;
  perform pg_temp.expect_error(format('select public.staff_set_room_status(%L,%L,%L,null,%L)', room, st, 'dang_giu', n), 'HELD_UNTIL_REQUIRED');
  raise notice 'OK  QL-22 đánh dấu đã thuê: tắt đường dẫn, huỷ lịch sắp tới, ghi nhật ký';

  -- Khung bị gỡ thì khách không giữ được
  perform public.staff_set_room_status(room, st, 'trong', null, n);
  k := public.staff_add_slots(room, st, array['2026-12-04 03:00+00']::timestamptz[], n);
  select id into s3 from public.availability_slots where starts_at = '2026-12-04 03:00+00';
  update public.availability_slots set active = false where id = s3;
  perform pg_temp.expect_error(format('select public.hold_slot(%L,%L,%L)', '00000000-0000-0000-0000-0000000000c1', s3, n), 'SLOT_NOT_FOUND');
  raise notice 'OK  khung giờ đã gỡ thì khách không chọn được';
end $$;
rollback;
