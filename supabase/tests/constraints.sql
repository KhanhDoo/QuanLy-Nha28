-- Kiểm thử các ràng buộc trong cơ sở dữ liệu (BR-01, BR-06, BR-12, BR-39).
\set ON_ERROR_STOP on
begin;

insert into public.rooms (id, slug, name) values
  ('00000000-0000-0000-0000-0000000000a1', 'phong-302', 'Phòng 302'),
  ('00000000-0000-0000-0000-0000000000a2', 'phong-205', 'Phòng 205'),
  ('00000000-0000-0000-0000-0000000000a3', 'phong-101', 'Phòng 101');

insert into public.availability_slots (id, room_id, starts_at, ends_at) values
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000a1', '2026-12-01 06:30+00', '2026-12-01 07:30+00'),
  ('00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-0000000000a2', '2026-12-01 06:30+00', '2026-12-01 07:30+00'),
  ('00000000-0000-0000-0000-0000000000b3', '00000000-0000-0000-0000-0000000000a3', '2026-12-01 06:30+00', '2026-12-01 07:30+00'),
  ('00000000-0000-0000-0000-0000000000b4', '00000000-0000-0000-0000-0000000000a1', '2026-12-01 08:00+00', '2026-12-01 09:00+00');

insert into public.customers (id, email) values
  ('00000000-0000-0000-0000-0000000000c1', 'khach1@gmail.com'),
  ('00000000-0000-0000-0000-0000000000c2', 'khach2@gmail.com');

-- Khách 1 giữ chỗ khung b1.
insert into public.bookings (room_id, slot_id, customer_id, starts_at, ends_at, status, hold_expires_at)
values ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000c1',
        '2026-12-01 06:30+00', '2026-12-01 07:30+00', 'holding', now() + interval '15 minutes');

-- BR-06: khách 2 không giữ được cùng khung.
do $$ begin
  insert into public.bookings (room_id, slot_id, customer_id, starts_at, ends_at, status, hold_expires_at)
  values ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000c2',
          '2026-12-01 06:30+00', '2026-12-01 07:30+00', 'holding', now() + interval '15 minutes');
  raise exception 'FAIL: đặt trùng khung giờ vẫn lọt';
exception when unique_violation then raise notice 'OK  BR-06 chống đặt trùng khung giờ';
end $$;

-- Hết giữ chỗ (huỷ) thì khách 2 đặt được.
update public.bookings set status = 'cancelled', cancelled_by = 'system' where slot_id = '00000000-0000-0000-0000-0000000000b1';
insert into public.bookings (room_id, slot_id, customer_id, starts_at, ends_at, status)
values ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000c2',
        '2026-12-01 06:30+00', '2026-12-01 07:30+00', 'confirmed');
do $$ begin raise notice 'OK  BR-09 giờ được nhả thì người khác đặt được'; end $$;

-- BR-39: khách 2 không có 2 lịch còn hiệu lực cho cùng phòng.
do $$ begin
  insert into public.bookings (room_id, slot_id, customer_id, starts_at, ends_at, status)
  values ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000b4', '00000000-0000-0000-0000-0000000000c2',
          '2026-12-01 08:00+00', '2026-12-01 09:00+00', 'confirmed');
  raise exception 'FAIL: 2 lịch cùng phòng vẫn lọt';
exception when unique_violation then raise notice 'OK  BR-39 một lịch còn hiệu lực mỗi phòng';
end $$;

-- BR-12: tối đa 2 lịch còn hiệu lực mỗi khách.
insert into public.bookings (room_id, slot_id, customer_id, starts_at, ends_at, status)
values ('00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-0000000000c2',
        '2026-12-01 06:30+00', '2026-12-01 07:30+00', 'confirmed');
do $$ begin
  insert into public.bookings (room_id, slot_id, customer_id, starts_at, ends_at, status)
  values ('00000000-0000-0000-0000-0000000000a3', '00000000-0000-0000-0000-0000000000b3', '00000000-0000-0000-0000-0000000000c2',
          '2026-12-01 06:30+00', '2026-12-01 07:30+00', 'confirmed');
  raise exception 'FAIL: lịch thứ 3 vẫn lọt';
exception when raise_exception then
  if sqlerrm <> 'CUSTOMER_ACTIVE_LIMIT' then raise; end if;
  raise notice 'OK  BR-12 tối đa 2 lịch còn hiệu lực';
end $$;

-- BR-01: khung giờ phải đúng 60 phút.
do $$ begin
  insert into public.availability_slots (room_id, starts_at, ends_at)
  values ('00000000-0000-0000-0000-0000000000a1', '2026-12-02 06:30+00', '2026-12-02 07:00+00');
  raise exception 'FAIL: khung 30 phút vẫn lọt';
exception when check_violation then raise notice 'OK  BR-01 khung giờ 60 phút';
end $$;

-- Giữ chỗ bắt buộc có thời điểm hết hạn.
do $$ begin
  insert into public.bookings (room_id, slot_id, customer_id, starts_at, ends_at, status)
  values ('00000000-0000-0000-0000-0000000000a3', '00000000-0000-0000-0000-0000000000b3', '00000000-0000-0000-0000-0000000000c1',
          '2026-12-01 06:30+00', '2026-12-01 07:30+00', 'holding');
  raise exception 'FAIL: giữ chỗ không có hạn vẫn lọt';
exception when check_violation then raise notice 'OK  BR-09 giữ chỗ luôn có hạn';
end $$;

-- Mọi bảng đều bật Row Level Security.
do $$ declare n int; begin
  select count(*) into n from pg_tables where schemaname = 'public' and not rowsecurity;
  if n > 0 then raise exception 'FAIL: % bảng chưa bật RLS', n; end if;
  raise notice 'OK  mọi bảng đã bật Row Level Security';
end $$;

rollback;
