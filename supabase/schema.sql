-- SAAHAYAA — Supabase / Postgres schema with row-level security.
-- Run in the Supabase SQL editor, then set VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY.
-- Auth users come from Supabase Auth (auth.users); profiles extend them.

create type user_role as enum ('elder','caregiver');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null, role user_role not null,
  age int, city text, phone text,
  medical_history text, doctor_name text, doctor_hospital text, doctor_phone text,
  created_at timestamptz default now()
);

create table public.caregiver_relationships (
  id uuid primary key default gen_random_uuid(),
  elder_id uuid not null references public.profiles(id) on delete cascade,
  caregiver_id uuid references public.profiles(id) on delete cascade,
  relation text, status text default 'invited' check (status in ('invited','active','revoked')),
  can_view_health boolean default false, can_view_meds boolean default false,
  is_emergency boolean default false,
  created_at timestamptz default now(), unique (elder_id, caregiver_id)
);

create table public.trusted_contacts (
  id uuid primary key default gen_random_uuid(),
  elder_id uuid not null references public.profiles(id) on delete cascade,
  name text not null, relation text, phone text not null, email text,
  is_emergency boolean default false,
  can_view_health boolean default false, can_view_meds boolean default false,
  status text default 'active', created_at timestamptz default now()
);

create table public.medications (
  id uuid primary key default gen_random_uuid(),
  elder_id uuid not null references public.profiles(id) on delete cascade,
  name text not null, dosage text not null,
  frequency text default 'daily' check (frequency in ('daily','weekly')),
  stock int default 0, refill_at int default 7, notes text,
  created_at timestamptz default now()
);
create table public.medication_schedules (
  id uuid primary key default gen_random_uuid(),
  medication_id uuid not null references public.medications(id) on delete cascade,
  time_of_day time not null, days_of_week text[] default '{}'
);
create table public.medication_logs (
  id uuid primary key default gen_random_uuid(),
  medication_id uuid not null references public.medications(id) on delete cascade,
  elder_id uuid not null references public.profiles(id) on delete cascade,
  log_date date not null, status text check (status in ('taken','skipped')),
  created_at timestamptz default now(), unique (medication_id, log_date)
);

create table public.health_records (
  id uuid primary key default gen_random_uuid(),
  elder_id uuid not null references public.profiles(id) on delete cascade,
  type text check (type in ('bp','sugar','weight','note')),
  value numeric not null, secondary numeric, note text,
  recorded_on date default current_date, created_at timestamptz default now()
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  elder_id uuid not null references public.profiles(id) on delete cascade,
  doctor text not null, hospital text not null,
  appt_date date not null, appt_time time not null, reason text, notes text,
  status text default 'upcoming' check (status in ('upcoming','completed','cancelled')),
  created_at timestamptz default now()
);

create table public.daily_checkins (
  id uuid primary key default gen_random_uuid(),
  elder_id uuid not null references public.profiles(id) on delete cascade,
  checkin_date date default current_date, feeling text,
  meds_taken boolean, eaten boolean, needs_assistance boolean, note text,
  unique (elder_id, checkin_date)
);

create table public.assistance_requests (
  id uuid primary key default gen_random_uuid(),
  elder_id uuid not null references public.profiles(id) on delete cascade,
  category text not null, title text not null, details text,
  status text default 'pending' check (status in ('pending','accepted','in-progress','completed','cancelled')),
  created_at timestamptz default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text, title text not null, body text, read boolean default false,
  created_at timestamptz default now()
);

create table public.emergency_alerts (
  id uuid primary key default gen_random_uuid(),
  elder_id uuid not null references public.profiles(id) on delete cascade,
  status text default 'created' check (status in ('created','sent','acknowledged','cancelled','failed')),
  latitude double precision, longitude double precision, note text,
  created_at timestamptz default now()
  -- 'sent' must only be set by a server function after the SMS/push provider confirms.
);

-- ---------- Row-level security ----------
alter table public.profiles enable row level security;
alter table public.caregiver_relationships enable row level security;
alter table public.trusted_contacts enable row level security;
alter table public.medications enable row level security;
alter table public.medication_schedules enable row level security;
alter table public.medication_logs enable row level security;
alter table public.health_records enable row level security;
alter table public.appointments enable row level security;
alter table public.daily_checkins enable row level security;
alter table public.assistance_requests enable row level security;
alter table public.notifications enable row level security;
alter table public.emergency_alerts enable row level security;

-- Helper: is the caller an active caregiver of this elder (optionally with a permission)?
create or replace function public.is_caregiver_of(elder uuid, perm text default null)
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.caregiver_relationships r
    where r.elder_id = elder and r.caregiver_id = auth.uid() and r.status = 'active'
      and (perm is null
        or (perm = 'health' and r.can_view_health)
        or (perm = 'meds' and r.can_view_meds)
        or (perm = 'emergency' and r.is_emergency))
  );
$$;

-- Profiles: own row full access; caregivers may read their elder's basic profile.
create policy "own profile" on public.profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy "caregiver reads elder" on public.profiles for select using (public.is_caregiver_of(id));

-- Relationships: elder manages; caregiver can read own rows.
create policy "elder manages relationships" on public.caregiver_relationships for all
  using (elder_id = auth.uid()) with check (elder_id = auth.uid());
create policy "caregiver reads relationships" on public.caregiver_relationships for select
  using (caregiver_id = auth.uid());

-- Elder-owned data: elder full access.
create policy "elder owns contacts" on public.trusted_contacts for all using (elder_id = auth.uid()) with check (elder_id = auth.uid());
create policy "elder owns meds" on public.medications for all using (elder_id = auth.uid()) with check (elder_id = auth.uid());
create policy "elder owns schedules" on public.medication_schedules for all
  using (exists (select 1 from public.medications m where m.id = medication_id and m.elder_id = auth.uid()))
  with check (exists (select 1 from public.medications m where m.id = medication_id and m.elder_id = auth.uid()));
create policy "elder owns med logs" on public.medication_logs for all using (elder_id = auth.uid()) with check (elder_id = auth.uid());
create policy "elder owns health" on public.health_records for all using (elder_id = auth.uid()) with check (elder_id = auth.uid());
create policy "elder owns appointments" on public.appointments for all using (elder_id = auth.uid()) with check (elder_id = auth.uid());
create policy "elder owns checkins" on public.daily_checkins for all using (elder_id = auth.uid()) with check (elder_id = auth.uid());
create policy "elder owns requests" on public.assistance_requests for all using (elder_id = auth.uid()) with check (elder_id = auth.uid());
create policy "elder owns alerts" on public.emergency_alerts for all using (elder_id = auth.uid()) with check (elder_id = auth.uid());
create policy "own notifications" on public.notifications for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Caregiver read access, permission-scoped.
create policy "caregiver reads meds" on public.medications for select using (public.is_caregiver_of(elder_id, 'meds'));
create policy "caregiver reads med logs" on public.medication_logs for select using (public.is_caregiver_of(elder_id, 'meds'));
create policy "caregiver reads health" on public.health_records for select using (public.is_caregiver_of(elder_id, 'health'));
create policy "caregiver reads appointments" on public.appointments for select using (public.is_caregiver_of(elder_id));
create policy "caregiver reads checkins" on public.daily_checkins for select using (public.is_caregiver_of(elder_id));
create policy "caregiver reads/updates requests" on public.assistance_requests for select using (public.is_caregiver_of(elder_id));
create policy "caregiver updates request status" on public.assistance_requests for update
  using (public.is_caregiver_of(elder_id)) with check (public.is_caregiver_of(elder_id));
create policy "emergency caregiver reads alerts" on public.emergency_alerts for select
  using (public.is_caregiver_of(elder_id, 'emergency'));
