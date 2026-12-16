-- Cards sync (v1): folders, cards, review schedules and review history per user.
--
-- Records: `payload` is the client record as JSON (CardGroup, VocabularyCard,
-- CardSchedule, ReviewEvent). The server validates each shape; the database only
-- enforces ownership, identity, size and tombstone rules. Tables are independent:
-- a card may point to a folder that is not here, so there are no cascade keys
-- between them.
--
-- Deletes are tombstones: `deleted_at` is set and `payload` is cleared. Users have
-- no DELETE privilege, so a record cannot disappear and then be uploaded again.
-- Rows are only removed when the auth user is removed.
--   * Cards, schedules and review events: a tombstone is final. Later writes are
--     skipped silently (no error and no returned row).
--   * Folders: a later upsert revives them, because default folders have fixed
--     ids and the app creates them again (for example "others").
--   * Review events are append-only: only the change to a tombstone is applied.
--   * Deleting a card also buries its schedule and review events.
--
-- Incremental download cursor: `change_seq` comes from one sequence and is set by
-- the server on every write, as is `changed_at`; client values are overwritten.
-- A sequence alone could skip rows: a transaction holding a lower value may
-- commit after a higher one was already downloaded. So every writer first takes
-- a per-user advisory lock that lasts until commit. For one user, a new value is
-- assigned only after all lower ones are committed or rolled back, so the rows a
-- reader sees never have a pending gap below them. Gaps from skipped or failed
-- writes are normal. The sequence must keep CACHE 1.
-- Read changes with `change_seq > cursor order by change_seq`, and keep one cursor
-- per table. One cursor shared by the four tables is only safe if a single SQL
-- statement reads all of them, because separate queries see different snapshots.
-- Order by `change_seq`, never by `changed_at`.

create sequence if not exists public.cards_sync_change_seq as bigint cache 1;
revoke all on sequence public.cards_sync_change_seq from anon, authenticated;
grant usage on sequence public.cards_sync_change_seq to authenticated;

create table if not exists public.card_folders (
  user_id uuid not null references auth.users (id) on delete cascade,
  id text not null,
  payload jsonb,
  deleted_at timestamptz,
  change_seq bigint not null,
  changed_at timestamptz not null,
  primary key (user_id, id),
  constraint card_folders_id_length check (char_length(id) between 1 and 200),
  constraint card_folders_payload_shape check (
    payload is null or (
      jsonb_typeof(payload) = 'object'
      and coalesce(payload ->> 'id' = id, false)
      and octet_length(payload::text) <= 8192
    )
  ),
  constraint card_folders_tombstone check ((deleted_at is null) = (payload is not null))
);

create table if not exists public.cards (
  user_id uuid not null references auth.users (id) on delete cascade,
  id text not null,
  payload jsonb,
  deleted_at timestamptz,
  change_seq bigint not null,
  changed_at timestamptz not null,
  primary key (user_id, id),
  constraint cards_id_length check (char_length(id) between 1 and 200),
  constraint cards_payload_shape check (
    payload is null or (
      jsonb_typeof(payload) = 'object'
      and coalesce(payload ->> 'id' = id, false)
      and octet_length(payload::text) <= 32768
    )
  ),
  constraint cards_tombstone check ((deleted_at is null) = (payload is not null))
);

create table if not exists public.card_schedules (
  user_id uuid not null references auth.users (id) on delete cascade,
  card_id text not null,
  payload jsonb,
  deleted_at timestamptz,
  change_seq bigint not null,
  changed_at timestamptz not null,
  primary key (user_id, card_id),
  constraint card_schedules_card_id_length check (char_length(card_id) between 1 and 200),
  constraint card_schedules_payload_shape check (
    payload is null or (
      jsonb_typeof(payload) = 'object'
      and coalesce(payload ->> 'cardId' = card_id, false)
      and octet_length(payload::text) <= 4096
    )
  ),
  constraint card_schedules_tombstone check ((deleted_at is null) = (payload is not null))
);

create table if not exists public.card_review_events (
  user_id uuid not null references auth.users (id) on delete cascade,
  id text not null,
  card_id text not null,
  payload jsonb,
  deleted_at timestamptz,
  change_seq bigint not null,
  changed_at timestamptz not null,
  primary key (user_id, id),
  constraint card_review_events_id_length check (char_length(id) between 1 and 200),
  constraint card_review_events_card_id_length check (char_length(card_id) between 1 and 200),
  constraint card_review_events_payload_shape check (
    payload is null or (
      jsonb_typeof(payload) = 'object'
      and coalesce(payload ->> 'id' = id and payload ->> 'cardId' = card_id, false)
      and octet_length(payload::text) <= 4096
    )
  ),
  constraint card_review_events_tombstone check ((deleted_at is null) = (payload is not null))
);

create index if not exists card_folders_changes_idx
  on public.card_folders (user_id, change_seq);
create index if not exists cards_changes_idx
  on public.cards (user_id, change_seq);
create index if not exists card_schedules_changes_idx
  on public.card_schedules (user_id, change_seq);
create index if not exists card_review_events_changes_idx
  on public.card_review_events (user_id, change_seq);
create index if not exists card_review_events_card_idx
  on public.card_review_events (user_id, card_id);

-- Runs once per statement, before any row is locked, so that a writer never
-- waits for the user lock while holding a row another writer needs.
create or replace function public.cards_sync_lock_writer()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null then
    perform pg_advisory_xact_lock(
      hashtextextended('cards_sync:' || (select auth.uid())::text, 0)
    );
  end if;
  return null;
end;
$$;

create or replace function public.cards_sync_stamp_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Covers writers without a user session, such as the service role.
  perform pg_advisory_xact_lock(
    hashtextextended('cards_sync:' || new.user_id::text, 0)
  );
  if new.deleted_at is not null then
    new.deleted_at := now();
    new.payload := null;
  end if;
  new.change_seq := nextval('public.cards_sync_change_seq');
  new.changed_at := now();
  return new;
end;
$$;

-- Progress written for a deleted card is stored as already deleted.
create or replace function public.cards_sync_bury_orphan()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (
    select 1
    from public.cards
    where cards.user_id = new.user_id
      and cards.id = new.card_id
      and cards.deleted_at is not null
  ) then
    new.deleted_at := now();
    new.payload := null;
  end if;
  return new;
end;
$$;

-- Returning null skips the update.
create or replace function public.cards_sync_keep_tombstone()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.deleted_at is not null then
    return null;
  end if;
  return new;
end;
$$;

create or replace function public.cards_sync_keep_review_event()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.deleted_at is not null or new.deleted_at is null then
    return null;
  end if;
  return new;
end;
$$;

create or replace function public.cards_sync_bury_card_progress()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  update public.card_schedules
  set deleted_at = now(), payload = null
  where user_id = new.user_id and card_id = new.id and deleted_at is null;

  update public.card_review_events
  set deleted_at = now(), payload = null
  where user_id = new.user_id and card_id = new.id and deleted_at is null;

  return null;
end;
$$;

-- Row triggers of the same kind run in name order: stamp, bury, keep.

drop trigger if exists cards_sync_lock on public.card_folders;
create trigger cards_sync_lock
before insert or update on public.card_folders
for each statement execute function public.cards_sync_lock_writer();

drop trigger if exists cards_sync_10_stamp on public.card_folders;
create trigger cards_sync_10_stamp
before insert or update on public.card_folders
for each row execute function public.cards_sync_stamp_change();

drop trigger if exists cards_sync_lock on public.cards;
create trigger cards_sync_lock
before insert or update on public.cards
for each statement execute function public.cards_sync_lock_writer();

drop trigger if exists cards_sync_10_stamp on public.cards;
create trigger cards_sync_10_stamp
before insert or update on public.cards
for each row execute function public.cards_sync_stamp_change();

drop trigger if exists cards_sync_30_keep on public.cards;
create trigger cards_sync_30_keep
before update on public.cards
for each row execute function public.cards_sync_keep_tombstone();

drop trigger if exists cards_sync_bury_progress on public.cards;
create trigger cards_sync_bury_progress
after insert or update on public.cards
for each row when (new.deleted_at is not null)
execute function public.cards_sync_bury_card_progress();

drop trigger if exists cards_sync_lock on public.card_schedules;
create trigger cards_sync_lock
before insert or update on public.card_schedules
for each statement execute function public.cards_sync_lock_writer();

drop trigger if exists cards_sync_10_stamp on public.card_schedules;
create trigger cards_sync_10_stamp
before insert or update on public.card_schedules
for each row execute function public.cards_sync_stamp_change();

drop trigger if exists cards_sync_20_bury on public.card_schedules;
create trigger cards_sync_20_bury
before insert or update on public.card_schedules
for each row execute function public.cards_sync_bury_orphan();

drop trigger if exists cards_sync_30_keep on public.card_schedules;
create trigger cards_sync_30_keep
before update on public.card_schedules
for each row execute function public.cards_sync_keep_tombstone();

drop trigger if exists cards_sync_lock on public.card_review_events;
create trigger cards_sync_lock
before insert or update on public.card_review_events
for each statement execute function public.cards_sync_lock_writer();

drop trigger if exists cards_sync_10_stamp on public.card_review_events;
create trigger cards_sync_10_stamp
before insert or update on public.card_review_events
for each row execute function public.cards_sync_stamp_change();

drop trigger if exists cards_sync_20_bury on public.card_review_events;
create trigger cards_sync_20_bury
before insert or update on public.card_review_events
for each row execute function public.cards_sync_bury_orphan();

drop trigger if exists cards_sync_30_keep on public.card_review_events;
create trigger cards_sync_30_keep
before update on public.card_review_events
for each row execute function public.cards_sync_keep_review_event();

-- Supabase grants every privilege on new tables by default, including DELETE and
-- TRUNCATE (which ignores row level security), so revoke before granting.

alter table public.card_folders enable row level security;
revoke all on public.card_folders from anon, authenticated;
grant select, insert, update on public.card_folders to authenticated;

drop policy if exists "Users manage their own card folders" on public.card_folders;
create policy "Users manage their own card folders"
on public.card_folders
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

alter table public.cards enable row level security;
revoke all on public.cards from anon, authenticated;
grant select, insert, update on public.cards to authenticated;

drop policy if exists "Users manage their own cards" on public.cards;
create policy "Users manage their own cards"
on public.cards
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

alter table public.card_schedules enable row level security;
revoke all on public.card_schedules from anon, authenticated;
grant select, insert, update on public.card_schedules to authenticated;

drop policy if exists "Users manage their own card schedules" on public.card_schedules;
create policy "Users manage their own card schedules"
on public.card_schedules
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

alter table public.card_review_events enable row level security;
revoke all on public.card_review_events from anon, authenticated;
grant select, insert, update on public.card_review_events to authenticated;

drop policy if exists "Users manage their own card review events" on public.card_review_events;
create policy "Users manage their own card review events"
on public.card_review_events
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
