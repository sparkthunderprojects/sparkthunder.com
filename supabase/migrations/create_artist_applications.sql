-- Artist applications from sparkthunder.com/careers.
--
-- This Supabase project is shared with another site, so everything here is
-- prefixed st_ and nothing outside that prefix is touched.
--
-- Who can do what:
--   * Inserts come only from the /api/careers/apply route, which uses the
--     service role key. The service role bypasses row level security, so there
--     is deliberately no INSERT policy: the public key cannot add rows.
--   * Reading, updating and deleting are limited to Sparkthunder admins, using
--     the existing st_is_admin() guard.

create table if not exists public.st_artist_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 254),
  location_timezone text not null check (char_length(location_timezone) between 2 and 120),
  primary_role text not null check (char_length(primary_role) between 2 and 120),
  preferred_imprint text not null default 'all',
  referring_imprint text not null default 'direct',
  portfolio_url text not null check (char_length(portfolio_url) <= 500),
  sequential_sample_url text not null check (char_length(sequential_sample_url) <= 500),
  page_rate text not null check (char_length(page_rate) between 2 and 120),
  weekly_capacity text not null check (char_length(weekly_capacity) between 2 and 60),
  notes text check (notes is null or char_length(notes) <= 3000),
  human_art_wfh_agreed boolean not null check (human_art_wfh_agreed is true),
  status text not null default 'new'
    check (status in ('new', 'shortlisted', 'test_assigned', 'rostered', 'archived')),
  internal_rating integer check (internal_rating is null or internal_rating between 1 and 10),
  internal_notes text,
  created_at timestamptz not null default now()
);

create index if not exists st_artist_applications_status_created_idx
  on public.st_artist_applications (status, created_at desc);
create index if not exists st_artist_applications_email_created_idx
  on public.st_artist_applications (email, created_at desc);

alter table public.st_artist_applications enable row level security;

-- The public and signed-in site visitors get no direct access at all.
revoke all on public.st_artist_applications from anon, authenticated;
grant select, update, delete on public.st_artist_applications to authenticated;

drop policy if exists "st admins read applications" on public.st_artist_applications;
create policy "st admins read applications" on public.st_artist_applications
  for select to authenticated using (st_is_admin());

drop policy if exists "st admins update applications" on public.st_artist_applications;
create policy "st admins update applications" on public.st_artist_applications
  for update to authenticated using (st_is_admin()) with check (st_is_admin());

drop policy if exists "st admins delete applications" on public.st_artist_applications;
create policy "st admins delete applications" on public.st_artist_applications
  for delete to authenticated using (st_is_admin());
