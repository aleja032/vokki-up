# Edit display name

Locator: `odd/tasks/edit-display-name.md` · Branch: `feat/edit-display-name` (stacked on `feat/ai-free-daily-quota`)

## Objective
Signed-in users can edit their display name from Settings > Profile.

## Why
The name is read from Supabase Auth `user_metadata.full_name` (or `name`) and there is no way to change it in the app.

## Scope
- Auth adapter operation that updates `user_metadata.full_name`.
- Inline editor in the account block of the profile panel: edit, save, cancel, error state, es/en copy.
- The new name shows wherever the session name is displayed, without a reload.

## Constraints
- Authenticated users only; guests see no change. No migration, no new table.
- Trim input; reject empty names; cap length.
- Never read `.env*`, no remote operations. No push or PR without the user.
- `src/components/brand/**` has unrelated uncommitted user-pending changes: do not touch or stage.

## Tasks
- [x] T1 Adapter operation and name validation, with tests. Route: delegated. Evidence: RED (missing module), then `vitest run src/lib/auth` 12/12; `tsc --noEmit` clean. Commit `5a17fd9`.
- [x] T2 Profile panel editor, styles and es/en copy, with tests. Route: delegated. Evidence: RED (missing module), then 10/10 editor tests; `pnpm test` fails only in the two pre-existing files; `pnpm lint` and `tsc --noEmit` clean. `pnpm build` skipped (dev server owns `.next`).

## Checks
`pnpm test`, `pnpm lint`, `pnpm build`. Test-first (Vitest).

## Delivery
Strategy: ask-on-risk. Forecast: ~300 authored lines.

## Progress
T1 and T2 done (T2 is the commit that records this line). Pending: manual check in the browser against a real signed-in session.
