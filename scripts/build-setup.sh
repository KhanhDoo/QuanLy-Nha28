#!/usr/bin/env bash
# Ghép migrations + dữ liệu mẫu + tài khoản chủ nhà thành supabase/setup-all.sql,
# để dán một lần vào Supabase → SQL Editor. Chạy lại mỗi khi thêm migration.
set -euo pipefail
out=supabase/setup-all.sql
{
  echo "-- Nhà 28 · CÀI ĐẶT MỘT LẦN: dán toàn bộ file này vào Supabase → SQL Editor → Run."
  echo "-- Trước khi chạy: sửa email ở cuối file thành Gmail của chủ nhà."
  echo "-- File được ghép từ supabase/migrations/*.sql và supabase/seed-demo.sql (tạo bằng scripts/build-setup.sh)."
  echo
  for f in supabase/migrations/*.sql supabase/seed-demo.sql; do echo "-- ===== $f ====="; cat "$f"; echo; done
  cat <<'SQL'
-- ===== Tài khoản chủ nhà đầu tiên =====
-- SỬA email bên dưới thành Gmail của chủ nhà rồi mới bấm Run.
insert into public.staff (email, full_name, role, active, can_mark_rented)
values ('email-chu-nha@gmail.com', 'Chủ nhà', 'owner', true, true)
on conflict (email) do update set role = 'owner', active = true;
SQL
} > "$out"
echo "Đã tạo $out"

# File nâng cấp cho dự án đã cài từ trước: chỉ gồm các migration từ đợt 3 trở đi (chạy nhiều lần không lỗi).
up=supabase/nang-cap.sql
{
  echo "-- Nhà 28 · NÂNG CẤP ĐỢT 3–5: dán toàn bộ file này vào Supabase → SQL Editor → Run."
  echo "-- Dành cho dự án đã chạy setup-all.sql trước đây. Chạy lại nhiều lần không sao."
  echo
  for f in supabase/migrations/2026112900*.sql supabase/migrations/2026113000*.sql supabase/migrations/2026120100*.sql supabase/migrations/2026120200*.sql supabase/migrations/2026120400*.sql supabase/migrations/2026120700*.sql supabase/migrations/2026120800*.sql supabase/migrations/2026121000*.sql; do echo "-- ===== $f ====="; cat "$f"; echo; done
} > "$up"
echo "Đã tạo $up"
