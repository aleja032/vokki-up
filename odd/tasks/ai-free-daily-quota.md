# AI free daily quota

Locator: `odd/tasks/ai-free-daily-quota.md` · Branch: `feat/ai-free-daily-quota`

## Objective
Let people try AI card capture without an API key of their own: 10 free words per day.

## Why
Today card capture fails without a saved or transient key, so new visitors cannot try the AI.

## Scope
- Guests and signed-in users without a saved key use a server-side Gemini key.
- Quota: 10 words per day per subject (user id when signed in, hashed IP for guests), plus a global daily cap configurable by env.
- A user's own key keeps the current behavior, with no quota.
- UI shows the remaining words and, when exhausted, invites adding an own key.

## Constraints
- The app key is server-only and never reaches the client or logs.
- Enforcement is server-side and atomic (concurrent requests cannot exceed the quota).
- Fail closed: missing configuration or an unavailable counter disables the free tier.
- Raw IPs are not stored.
- Never read `.env*`, never touch the remote Supabase project. The migration is a file the user applies.
- Out of scope: connection test, writing feedback, payments, captcha.

## Tasks
- [x] T1 Quota store: migration with atomic reserve/refund function (per subject + global), locked down from anon/authenticated roles; server adapter with tests. Route: delegated (2+ files).
  - Commit `c2e110f`. RED (modules missing) then GREEN: 24 tests in `src/domains/ai/free-quota/{config,store}.test.ts`.
  - Not verified: the SQL was never executed (Docker daemon down, no psql/supabase CLI, a throwaway PGlite run was denied by the auto mode classifier).
- [x] T2 Route integration: free-tier credential resolution in card capture, cap on returned words, refund on provider failure, limit on free image/text calls; tests. Route: delegated.
  - Commit `43fab5e`. RED then GREEN: 99/99 tests in `src/domains/ai` + `src/app/api/ai`, with provider and Supabase mocked.
- [x] T3 UI and copy: remove client-side key gating, show remaining words, exhausted state (es/en); env and setup docs in README. Route: delegated.
  - Commit `1ead9db`. RED then GREEN for `free-quota-notice.test.ts`; i18n coverage tests pass. Lint and build pass.
  - Not verified: the UI was not exercised in a browser.

- [x] T4 (R3-001, accepted by user) Keep and show text candidates when the image request fails for any reason, with a message about the image failure. Route: delegated.
  - Commit `3252bcd`. RED (module missing) then GREEN: `src/domains/ai/capture-requests.test.ts` (network, provider, unreadable image, free refusal, nothing to keep).
- [x] T5 (R3-002, accepted by user) Report the image-attempt limit as its own state; text capture stays available while words remain. Route: delegated.
  - Commit `b646f00`, new migration `20261216130000_ai_free_quota_image_limit.sql`. With only the first migration, the store tells the two refusals apart through `ai_free_remaining`. RED (4 failing) then GREEN in the store, capture and notice tests.
  - Not verified: the new SQL was never executed.
- [x] T6 (R3-003, accepted by user) Tell the user (es/en) when candidates were dropped because of the remaining quota. Route: delegated.
  - Commit `0c7db70`. RED (6 failing) then GREEN: `freeQuota.truncated` in the capture tests and `selectTruncationNotice` in the notice tests.
  - Not verified: the notice was not exercised in a browser.

## Acceptance
- A guest with no key gets cards, up to 10 words in a day; the next request is refused with a clear message.
- Reaching the global cap refuses free requests for everyone; own-key requests still work.
- A provider failure does not consume words.

## Checks
`pnpm test`, `pnpm lint`, `pnpm build`. Test-first for behavior changes (Vitest).

## Delivery
Strategy: ask-on-risk. Forecast: ~600 authored lines (over the ~400 budget; ask for chain strategy when a PR is requested). No push or PR without the user.

## Progress
T1-T3 implemented and committed on `feat/ai-free-daily-quota`.
- `pnpm lint`: pass. `pnpm build`: pass (after `pnpm install --frozen-lockfile`; local `node_modules` still had Next 16.3.6).
- `pnpm test`: 955 passed, 36 failed in `src/app/design-tokens.test.ts` and `src/components/ui/action-pill.test.tsx`; the same 36 failed before any tracked file was modified on this branch.
- Running authored size is well over the ~400 budget: ask for the chain strategy before opening a PR.

T4-T6 implemented. `pnpm test`: 978 passed, 36 failed (the same known failures). `pnpm lint` and `pnpm build`: pass.

Review: medium risk, granted, approved and acknowledged (lineage `review-b9980a4a6510dec5`, base `1d6553b`). Non-blocking follow-ups (R3-001 to R3-003 became T4-T6; R3-004 not started):
- R3-001: if the image request fails for a non-quota reason after the text request succeeded, the already charged text words are discarded.
- R3-002: hitting the image-attempt limit reports the quota as exhausted while words remain.
- R3-003: candidates beyond the remaining quota are dropped without telling the user.
- R3-004: the SQL functions have no database-level test (atomicity unproven).

Review of T4-T6: medium risk, granted, approved and acknowledged (lineage `review-0de9cd841285bb1d`, from the previously reviewed tree). Non-blocking follow-ups, not started:
- After a kept-text partial failure, the specific image error is replaced by a generic message.
- The `image` refusal branch of the second migration has no database-level test.

Next: apply both migrations, set the env vars (see README), and test end to end against a real Supabase project and Gemini key.
