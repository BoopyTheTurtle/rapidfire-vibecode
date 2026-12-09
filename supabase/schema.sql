-- Rapidfire Events: full schema, and security policies.
-- Run once in the Supabase SQL editor on a fresh project, then run
-- migration-002-categories-and-pictures.sql.

-- Tables ---------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  category text not null
    check (category in ('Ski trip', 'Hangout', 'Karaoke', 'Dinner', 'Other')),
  starts_at timestamptz not null,
  location text not null default '',
  description text not null default '',
  host_id uuid references public.profiles (id) on delete cascade, -- null = hostless
  created_at timestamptz not null default now()
);

create table public.rsvps (
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index events_starts_at_idx on public.events (starts_at);
create index comments_event_idx on public.comments (event_id, created_at);

-- A profile row for every new user -------------------------------------

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
      split_part(new.email, '@', 1)
    )
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row-level security ----------------------------------------------------
-- Signed-in users read everything. Nobody updates anything.

alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.rsvps enable row level security;
alter table public.comments enable row level security;

grant select on public.profiles, public.events, public.rsvps, public.comments to authenticated;
grant insert, delete on public.events, public.rsvps to authenticated;
grant insert on public.comments to authenticated;

create policy "signed-in users read profiles" on public.profiles
  for select to authenticated using (true);

create policy "signed-in users read events" on public.events
  for select to authenticated using (true);
create policy "users create events they host" on public.events
  for insert to authenticated with check (host_id = (select auth.uid()));
create policy "hosts delete their events" on public.events
  for delete to authenticated using (host_id = (select auth.uid()));

create policy "signed-in users read rsvps" on public.rsvps
  for select to authenticated using (true);
create policy "users add their own rsvp" on public.rsvps
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "users remove their own rsvp" on public.rsvps
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "signed-in users read comments" on public.comments
  for select to authenticated using (true);
create policy "users add their own comments" on public.comments
  for insert to authenticated with check (user_id = (select auth.uid()));
