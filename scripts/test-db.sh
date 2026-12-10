#!/usr/bin/env bash
# Chạy migration trên một Postgres tạm thời rồi kiểm thử các ràng buộc (cần Postgres cài trên máy).
set -euo pipefail
BIN=$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)
[ -n "${BIN:-}" ] || { echo "Không tìm thấy Postgres"; exit 1; }
DIR=$(mktemp -d)
trap '"$BIN/pg_ctl" -D "$DIR/data" stop -m immediate >/dev/null 2>&1 || true; rm -rf "$DIR"' EXIT
RUNAS=""
if [ "$(id -u)" = "0" ]; then chown -R postgres "$DIR"; RUNAS="sudo -u postgres"; fi
$RUNAS "$BIN/initdb" -D "$DIR/data" -A trust -U postgres >/dev/null
$RUNAS "$BIN/pg_ctl" -D "$DIR/data" -o "-k $DIR -c listen_addresses=''" -l "$DIR/log" start >/dev/null
for i in $(seq 1 30); do psql -h "$DIR" -U postgres -c 'select 1' >/dev/null 2>&1 && break; sleep 0.2; done
P="psql -h $DIR -U postgres -v ON_ERROR_STOP=1 -q"
$P -f supabase/tests/auth_stub.sql
for f in supabase/migrations/*.sql; do $P -f "$f"; done
for f in supabase/migrations/2026112900*.sql supabase/migrations/2026113000*.sql supabase/migrations/2026120100*.sql supabase/migrations/2026120200*.sql supabase/migrations/2026120400*.sql supabase/migrations/2026120700*.sql supabase/migrations/2026120800*.sql supabase/migrations/2026121000*.sql; do $P -f "$f"; done   # bản nâng cấp chạy lại không lỗi
for f in supabase/tests/constraints.sql supabase/tests/booking_functions.sql supabase/tests/staff_functions.sql supabase/tests/room_hold.sql supabase/tests/room_delete.sql; do $P -f "$f" 2>&1 | sed "s/^psql:[^:]*:[0-9]*: NOTICE:  //"; done
$P -f supabase/seed-demo.sql
$P -f supabase/seed-demo.sql   # chạy lại lần 2 không lỗi
$P -t -c "select 'OK  dữ liệu mẫu: ' || (select count(*) from public.rooms) || ' phòng, ' || (select count(*) from public.availability_slots) || ' khung giờ'"
echo "Kiểm thử cơ sở dữ liệu: đạt"
