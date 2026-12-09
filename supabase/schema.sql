-- Rapidfire Events: full schema, security policies, and seed events.
-- Run once in the Supabase SQL editor on a fresh project.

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
  host_id uuid references public.profiles (id) on delete cascade, -- null = seed event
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

-- Seed events -----------------------------------------------------------
-- Hostless, dated relative to today so they stay upcoming.

insert into public.events (title, category, starts_at, location, description) values
  ('Friday after-work hangout', 'Hangout',
   date_trunc('day', now()) + interval '2 days 17 hours 30 minutes',
   'The office rooftop',
   'Drinks, snacks, and no laptops. Bring a colleague you have not met yet.'),
  ('Karaoke night', 'Karaoke',
   date_trunc('day', now()) + interval '4 days 20 hours',
   'Echo Karaoke Bar, room 3',
   'Two hours, one private room, zero judgement. Duets encouraged.'),
  ('Team dinner: pasta edition', 'Dinner',
   date_trunc('day', now()) + interval '6 days 19 hours',
   'Trattoria da Luca',
   'Long table booked for twelve. Tell us about allergies in advance.'),
  ('Weekend ski trip', 'Ski trip',
   date_trunc('day', now()) + interval '10 days 7 hours',
   'Meet at the main station, platform 2',
   'Two days on the slopes for all levels. Rental gear available at the resort.'),
  ('Board games and pizza', 'Hangout',
   date_trunc('day', now()) + interval '12 days 18 hours',
   'Meeting room Aurora',
   'Bring your favourite game. Pizza arrives at seven.'),
  ('Night skiing session', 'Ski trip',
   date_trunc('day', now()) + interval '16 days 18 hours',
   'Local slope, lift A',
   'Floodlit pistes after work, hot chocolate after.'),
  ('90s hits karaoke battle', 'Karaoke',
   date_trunc('day', now()) + interval '20 days 20 hours 30 minutes',
   'Echo Karaoke Bar, main stage',
   'Teams of three. The crowd decides the winner.'),
  ('Morning run and coffee', 'Other',
   date_trunc('day', now()) + interval '23 days 7 hours 30 minutes',
   'Riverside path, by the bridge',
   'An easy five kilometres, then coffee. All paces welcome.');
