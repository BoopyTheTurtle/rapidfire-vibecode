# Rapidfire Events: plan

A ninety-minute build of an events app with real user login. The full spec is GitHub issue #1; the vocabulary is in `GLOSSARY.md`.

## Scope

### Can do

- Sign up with email, password, and display name; log in; log out.
- See a feed of all upcoming events, soonest first.
- Create an event: title, category (from a list, or your own), date and time in five-minute steps, location, description, and an optional picture.
- RSVP to anyone's event with one Going toggle, and see who is going.
- Delete an event you host.
- Comment on an event.

### Not today

- Rating events.
- Venue search.
- Follows, friends, invitations, and private events.
- Editing events; editing or deleting comments.
- RSVP states beyond Going (Maybe, Can't go).
- Capacity limits and notifications.
- Password reset, social login, and email confirmation.
- Automated tests.

## Phases

- [x] 1. Agree the scope (two rounds of questions, recorded in `GLOSSARY.md`).
- [x] 2. Write the spec (issue #1) and split it into six tickets (issues #2 to #7).
- [x] 3. Scaffold: Next.js app, accounts, route guard, shared styles, full SQL schema.
- [x] 4. Feed of upcoming events.
- [x] 5. Create an event.
- [x] 6. Event page with RSVP and who's going.
- [x] 7. Host deletes an event.
- [x] 8. Comments.
- [x] 9. Push to GitHub.
- [x] 10. Supabase: run `supabase/schema.sql`, turn off email confirmation.
- [x] 11. Vercel: import the repo, set the two environment variables, deploy.
- [x] 11a. Second round: dark theme, friendlier date picker, more categories, event pictures.
- [ ] 11b. Supabase: run `supabase/migration-002-categories-and-pictures.sql`.
- [ ] 12. Browser pass on the live link with two users (the eight steps in the spec).
- [ ] 13. Another team uses it from their own devices.

## Done means

| Check | Status |
|---|---|
| Scope | This file: "Can do" and "Not today" above. |
| Plan | This file: phases ticked as they finish. |
| Accounts | Built. Verify on the live link in phase 12. |
| Create | Built: a user creates an Event. Verify in phase 12. |
| Interact | Built: a user RSVPs to, or comments on, someone else's Event. Verify in phase 12. |
| Locked down | Built in the database. See "One access rule" below. Verify in phase 12. |
| Live | Phase 13. |
| Secrets safe | The repo holds no keys: `.gitignore` excludes every `.env*` file except the blank `.env.example`. Keys go straight from the Supabase dashboard into `.env.local` and Vercel, never into chat or an AI. |
| Explained | The three sections below. |

## Explained

### Tables

| Table | Holds | Key columns |
|---|---|---|
| `profiles` | One row per user: the display name others see. A trigger creates it on sign-up. | `id` (the auth user's id), `display_name` |
| `events` | One row per Event. | `title`, `category`, `starts_at`, `location`, `description`, `host_id`, `image_path` |
| `rsvps` | One row per user going to an event. | `event_id`, `user_id`; the pair is the primary key, so a user has at most one RSVP per event |
| `comments` | One row per Comment. | `event_id`, `user_id`, `body` |

Event pictures are files in a Supabase Storage bucket, `event-images`, one folder per user; `image_path` points at the file. Deleting an event deletes its RSVPs and comments with it. Supabase keeps emails and password hashes in its own private `auth.users` table, which the app never reads.

### One access rule

Only the Host can delete an event:

```sql
create policy "hosts delete their events" on public.events
  for delete to authenticated using (host_id = (select auth.uid()));
```

Postgres checks this rule on every delete, whoever sends it. The app hides the delete button from other users, but the hiding is courtesy; the rule is the lock. If user B calls Supabase directly to delete user A's event, the database matches no rows and deletes nothing. No policy permits an update on any table, so nobody can edit anyone's event either, including their own.

### One surprise

Linking tables can make a simple query ambiguous. The event page asks for an event together with its Host's display name. `events` points at `profiles` directly through `host_id`, but `rsvps` and `comments` each link `events` to `profiles` as well, so Supabase sees three routes from an event to a profile and refuses to guess. Left alone, the query would have failed and every event page would have shown "not found". The query now names the route it wants (`profiles!host_id`).

A second, smaller surprise: Next.js 16 renamed `middleware.ts` to `proxy.ts`, and its new project template turns on a prerendering mode that rejects per-user pages unless each is wrapped for streaming. Every page here is per-user, so the mode is off.
