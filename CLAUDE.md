# CLAUDE.md

## Agent skills

### Issue tracker

Issues live in this repo's GitHub Issues, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Project

Rapidfire Events: a Next.js 16 (App Router) app on Supabase and Vercel. Spec: GitHub issue #1. Vocabulary: `GLOSSARY.md`.

Next.js 16 differs from older versions (for example, `proxy.ts` replaces `middleware.ts`). Read @AGENTS.md and the guides under `node_modules/next/dist/docs/` before writing Next.js code.

- `npm run dev` runs the app locally; it needs `.env.local` (see `.env.example`).
- `npm run build` type-checks and builds. `npm run lint` lints. The project has no automated tests; the spec's browser pass is the test.
- `supabase/schema.sql` holds the base schema and the row-level security policies; numbered `supabase/migration-*.sql` files follow it. Edgar runs each once in the Supabase SQL editor, so every schema change needs a new migration file.
- Event pictures live in the public Storage bucket `event-images`, under a folder named after the uploader's user id. The browser shrinks a picture before the create-event server action uploads it.
- Pages read through `requireUser()` in `lib/auth.ts`, so row-level security applies. Mutations are server actions.
- Event times go through `parseEventTime` and `formatEventTime` in `lib/events.ts`.
- Shared CSS classes (`btn`, `card`, `input`, `badge`, ...) live in `app/globals.css`.
