-- Chỉ dùng khi kiểm thử trên Postgres thường: giả lập bảng auth.users của Supabase.
create schema if not exists auth;
create table if not exists auth.users (id uuid primary key default gen_random_uuid(), email text);
