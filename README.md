# Vokki Up

Mobile-first, local-first PWA to learn English vocabulary with spaced repetition. The UI is in Spanish.

## Stack

Next.js 16, React 19, TypeScript, Tailwind CSS v4, React Hook Form + Zod, Supabase, Vitest.

## Getting started

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

## Free AI quota

Guests and signed-in users without their own API key can create cards with AI on a server-side Gemini key. A saved key, or a key typed in Settings, is used as is and is never counted or replaced by the app key.

Limits, per UTC day:

- 10 words per person (user id when signed in, otherwise a keyed hash of the IP address; IPv6 is grouped by /64).
- 20 provider attempts per person, 5 of them with an image. Failed calls give the words back but not the attempt.
- A global cap on words for everybody (300 by default). The same number caps provider calls.

### Setup

1. Apply both migrations to the Supabase project, in order (SQL editor or `supabase db push`):
   - `supabase/migrations/20261216120000_ai_free_quota.sql`
   - `supabase/migrations/20261216130000_ai_free_quota_image_limit.sql`

   Deploy this version of the app before or together with the second one: an older app does not know the refusal it adds and reports it as the free AI being unavailable. The app also works with only the first migration applied.
2. Set these server-side variables in `.env.local` and in the hosting platform. None of them may use the `NEXT_PUBLIC_` prefix, except the Supabase URL the app already uses.

| Variable                        | Required | Value                                                                   |
| ------------------------------- | -------- | ----------------------------------------------------------------------- |
| `VOKKI_FREE_GEMINI_API_KEY`     | Yes      | Gemini key that pays for the free tier                                  |
| `VOKKI_FREE_IP_HASH_SECRET`     | Yes      | Random secret, 16+ characters (`openssl rand -hex 32`)                  |
| `SUPABASE_SERVICE_ROLE_KEY`     | Yes      | Service role key, used only on the server for the counters              |
| `NEXT_PUBLIC_SUPABASE_URL`      | Yes      | Supabase project URL                                                    |
| `VOKKI_FREE_DAILY_GLOBAL_WORDS` | No       | Global words per day. Default `300`; an invalid value disables the tier |
| `VOKKI_FREE_TRUSTED_IP_HEADER`  | No       | Header with the client IP. Not needed on Vercel (see below)             |

If a required variable is missing the free tier is off and the app asks for a key, as before. If the counters cannot be reached, free requests are refused.

### Client IP

Guests are identified only by a header that the hosting platform sets itself. On Vercel that is `x-vercel-forwarded-for`, used automatically. On another host set `VOKKI_FREE_TRUSTED_IP_HEADER` to a header your proxy **overwrites** (for example `cf-connecting-ip` behind Cloudflare, with the origin closed to direct traffic). Never point it at a header clients can set, or anyone can mint new quotas. Without a trusted header, guests get no free tier; in `pnpm dev` all guests share one quota.

Set a budget alert or a quota on the Gemini key as well: the counters limit this app, not the key.

## Scripts

| Script       | Purpose              |
| ------------ | -------------------- |
| `pnpm dev`   | Start the dev server |
| `pnpm build` | Production build     |
| `pnpm lint`  | Lint `src`           |
| `pnpm test`  | Run the Vitest suite |
