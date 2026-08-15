-- ============================================================
-- Student Management System - Supabase schema
-- Run this in the Supabase SQL Editor.
-- ============================================================

create extension if not exists pgcrypto;

-- Students (roster)
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text,
  grade text,
  section text,
  phone text,
  created_at timestamptz not null default now()
);

-- Profiles (linked to Firebase auth uid)
create table if not exists public.profiles (
  uid text primary key,
  email text,
  full_name text,
  role text not null check (role in ('student', 'teacher')),
  student_id uuid references public.students(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Attendance
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  date date not null,
  status text not null check (status in ('present', 'late', 'absent')),
  teacher_uid text,
  created_at timestamptz not null default now(),
  unique (student_id, date)
);

-- Leave / sick requests
create table if not exists public.leaves (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  type text not null check (type in ('sick', 'casual', 'other')),
  reason text,
  from_date date not null,
  to_date date not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  response_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

-- Marks / grades
create table if not exists public.marks (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  subject text not null,
  term text not null,
  score numeric not null,
  max_score numeric not null,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Row Level Security (permissive policies for this app)
-- Tighten these before going to production.
-- ============================================================
alter table public.students enable row level security;
alter table public.profiles enable row level security;
alter table public.attendance enable row level security;
alter table public.leaves enable row level security;
alter table public.marks enable row level security;

create policy "students select" on public.students for select using (true);
create policy "students insert" on public.students for insert with check (true);
create policy "students update" on public.students for update using (true);
create policy "students delete" on public.students for delete using (true);

create policy "profiles select" on public.profiles for select using (true);
create policy "profiles insert" on public.profiles for insert with check (true);
create policy "profiles update" on public.profiles for update using (true);

create policy "attendance select" on public.attendance for select using (true);
create policy "attendance insert" on public.attendance for insert with check (true);
create policy "attendance update" on public.attendance for update using (true);

create policy "leaves select" on public.leaves for select using (true);
create policy "leaves insert" on public.leaves for insert with check (true);
create policy "leaves update" on public.leaves for update using (true);

create policy "marks select" on public.marks for select using (true);
create policy "marks insert" on public.marks for insert with check (true);
create policy "marks update" on public.marks for update using (true);
