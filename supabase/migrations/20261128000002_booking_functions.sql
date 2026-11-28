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
