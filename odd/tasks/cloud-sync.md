# Cloud sync (v1)

## Objective
A signed-in user keeps cards, folders, review schedules and review history across devices.

## Why
The login promises sync, but `POST /api/sync/cards` always answers 503, nothing downloads and no tables exist. Approved by the user before the writing feature.

## Decisions (user, 2026-11-30)
1. Empty account at sign-in: device data is uploaded to it.
2. Account with data at sign-in: account data replaces the device data; guest data is discarded. No merge.
3. Sign out clears the device's learning data. With changes not yet uploaded, warn first.

## Working defaults (parent; not user decisions, revisit if needed)
- Conflicts between devices on one account: the last change accepted by the server wins, per record. Review events are append-only and idempotent by id.
- Deletes are server tombstones so a deleted record cannot come back. Deleting a card also removes its schedule and review events, as it does locally today.
- Rows keyed by (user_id, id): fixed seed ids collapse; no cascade foreign keys between cards and folders.
- v1 excludes notes, review sessions and settings.

## Constraints
- Never connect to or change the remote Supabase project; migrations are files the user applies (needs explicit authorization otherwise). No `.env*`.
- User asked to save tokens: tests are written, not run; verify with tsc and eslint.
- Push each finished unit to `stage`.

## Tasks
- [x] S1 Fix the local queue and status: a push must not erase operations enqueued meanwhile (cards-auto-sync.ts:53,119); one invalid operation must not empty the queue (local-queue.ts:11-14); order folder deletes after card moves; pending review events of deleted cards; no retry loop; "Sincronizado"/"Al día" must not claim sync from navigator.onLine alone.
- [ ] S2 Migration: per-user tables with RLS, following existing conventions, plus how the user applies it.
- [ ] S3 Push API, initial upload and download that updates mounted state without echoing operations.
- [ ] S4 Sign-in rules, account switch and sign-out cleanup with the pending-changes warning.

## Delivery
One writer at a time, one commit per unit, pushed to stage. Forecast well above 400 authored lines; slices are the units.

## Progress and evidence
### S1 (delegated writer)
- The drain returns an outcome by operation id; it is applied to a fresh read of the queue.
- Reading keeps every valid operation; corrupt entries are dropped on the next write.
- Push order: upserts folder, card, schedule, review; then deletes in reverse.
- Deleting cards discards their queued review events.
- Another tab triggers a push only when it adds a new operation id. Failures retry on reconnect, focus, sign-in or a new change; there is no timer.
- The indicator says "En línea" until a successful push leaves nothing pending. No new UI surfaces.
- Left as is: notes are queued but never uploaded (out of v1), and the indicator ignores them.
- Checks: `npx tsc --noEmit` clean; `npx eslint` on changed files clean. Tests written and updated but NOT run (user instruction). RED/GREEN not observed.
