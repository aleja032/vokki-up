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

## Scripts

| Script       | Purpose              |
| ------------ | -------------------- |
| `pnpm dev`   | Start the dev server |
| `pnpm build` | Production build     |
| `pnpm lint`  | Lint `src`           |
| `pnpm test`  | Run the Vitest suite |
