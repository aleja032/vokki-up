-- Free daily quota for AI card capture without a user-owned API key.
--
-- One row per UTC day and subject. A subject is `user:<auth user id>` or
-- `ip:<HMAC of the client address>`; raw addresses are never stored. The row
-- with subject `global` holds the totals for everybody.
--
-- `words` counts words reserved or used and can go down when a reservation is
-- settled. `calls` and `image_calls` count provider attempts and never go down,
-- so failed requests cannot be retried without bound.
--
-- Only the server (service role) may read or write this data. anon and
-- authenticated get no table privileges, no policies and no EXECUTE.
--
-- Atomicity: ai_free_reserve locks the global row of the day first and then the
-- subject row, and keeps both locks until its transaction ends. Concurrent
-- reservations therefore run one after another and see each other's counters.
-- ai_free_settle takes the locks in the same order, so the two cannot deadlock.

create table if not exists public.ai_free_usage (
  day date not null,
  subject text not null,
  words integer not null default 0,
  calls integer not null default 0,
  image_calls integer not null default 0,
  primary key (day, subject),
  constraint ai_free_usage_subject_shape check (
    subject = 'global' or subject ~ '^(user|ip):[0-9a-zA-Z-]{1,128}$'
  ),
  constraint ai_free_usage_non_negative check (
    words >= 0 and calls >= 0 and image_calls >= 0
  )
);

alter table public.ai_free_usage enable row level security;
revoke all on public.ai_free_usage from public, anon, authenticated;
grant select, insert, update, delete on public.ai_free_usage to service_role;

-- Holds up to p_words words for one provider call, or refuses it.
-- reason is 'granted', 'subject' (this subject is out of words or calls) or
-- 'global' (the daily cap for everybody is reached).
create or replace function public.ai_free_reserve(
  p_subject text,
  p_kind text,
  p_words integer,
  p_subject_words integer,
  p_global_words integer,
  p_subject_calls integer,
  p_subject_image_calls integer,
  p_global_calls integer
)
returns table (granted integer, remaining integer, reason text, quota_day date)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_day date;
  v_global public.ai_free_usage%rowtype;
  v_subject public.ai_free_usage%rowtype;
  v_subject_left integer;
  v_global_left integer;
  v_granted integer;
  v_image integer;
begin
  if p_subject is null or p_subject = 'global'
    or p_kind is null or p_kind not in ('text', 'image')
    or p_words is null or p_words < 1
    or p_subject_words is null or p_global_words is null
    or p_subject_calls is null or p_subject_image_calls is null
    or p_global_calls is null
  then
    raise exception 'invalid free quota reservation' using errcode = '22023';
  end if;

  v_day := (now() at time zone 'utc')::date;
  v_image := case when p_kind = 'image' then 1 else 0 end;

  insert into public.ai_free_usage (day, subject)
  values (v_day, 'global')
  on conflict do nothing;
  if found then
    -- First free request of the day: drop counters that no longer matter.
    delete from public.ai_free_usage where day < v_day - 7;
  end if;

  select * into v_global
  from public.ai_free_usage u
  where u.day = v_day and u.subject = 'global'
  for update;

  if v_global.words >= p_global_words or v_global.calls >= p_global_calls then
    return query select 0, 0, 'global'::text, v_day;
    return;
  end if;

  insert into public.ai_free_usage (day, subject)
  values (v_day, p_subject)
  on conflict do nothing;

  select * into v_subject
  from public.ai_free_usage u
  where u.day = v_day and u.subject = p_subject
  for update;

  if v_subject.words >= p_subject_words
    or v_subject.calls >= p_subject_calls
    or (v_image = 1 and v_subject.image_calls >= p_subject_image_calls)
  then
    return query
      select 0, greatest(p_subject_words - v_subject.words, 0), 'subject'::text, v_day;
    return;
  end if;

  v_subject_left := p_subject_words - v_subject.words;
  v_global_left := p_global_words - v_global.words;
  v_granted := least(p_words, v_subject_left, v_global_left);

  update public.ai_free_usage u
  set words = u.words + v_granted,
      calls = u.calls + 1,
      image_calls = u.image_calls + v_image
  where u.day = v_day and u.subject in ('global', p_subject);

  return query
    select
      v_granted,
      least(v_subject_left, v_global_left) - v_granted,
      'granted'::text,
      v_day;
end;
$$;

-- Replaces a reservation with the words actually used (0 refunds all of them)
-- and returns the words the subject has left on that day.
create or replace function public.ai_free_settle(
  p_subject text,
  p_day date,
  p_reserved integer,
  p_used integer,
  p_subject_words integer,
  p_global_words integer
)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_refund integer;
  v_global_words integer;
  v_subject_words integer;
begin
  if p_subject is null or p_subject = 'global' or p_day is null
    or p_reserved is null or p_reserved < 0
    or p_used is null or p_used < 0 or p_used > p_reserved
    or p_subject_words is null or p_global_words is null
  then
    raise exception 'invalid free quota settlement' using errcode = '22023';
  end if;

  v_refund := p_reserved - p_used;

  update public.ai_free_usage u
  set words = greatest(u.words - v_refund, 0)
  where u.day = p_day and u.subject = 'global'
  returning u.words into v_global_words;

  update public.ai_free_usage u
  set words = greatest(u.words - v_refund, 0)
  where u.day = p_day and u.subject = p_subject
  returning u.words into v_subject_words;

  return greatest(
    least(
      p_subject_words - coalesce(v_subject_words, 0),
      p_global_words - coalesce(v_global_words, 0)
    ),
    0
  );
end;
$$;

-- Words the subject could still use today. Read-only.
create or replace function public.ai_free_remaining(
  p_subject text,
  p_subject_words integer,
  p_global_words integer,
  p_subject_calls integer,
  p_global_calls integer
)
returns integer
language sql
stable
security invoker
set search_path = ''
as $$
  select case
    when coalesce(s.calls, 0) >= p_subject_calls
      or coalesce(g.calls, 0) >= p_global_calls
    then 0
    else greatest(
      least(
        p_subject_words - coalesce(s.words, 0),
        p_global_words - coalesce(g.words, 0)
      ),
      0
    )
  end
  from (select (now() at time zone 'utc')::date as day) today
  left join public.ai_free_usage g
    on g.day = today.day and g.subject = 'global'
  left join public.ai_free_usage s
    on s.day = today.day and s.subject = p_subject;
$$;

-- Functions are executable by PUBLIC by default, and Supabase also grants them
-- to anon and authenticated, so revoke from all three before granting.
revoke all on function public.ai_free_reserve(
  text, text, integer, integer, integer, integer, integer, integer
) from public, anon, authenticated;
revoke all on function public.ai_free_settle(
  text, date, integer, integer, integer, integer
) from public, anon, authenticated;
revoke all on function public.ai_free_remaining(
  text, integer, integer, integer, integer
) from public, anon, authenticated;

grant execute on function public.ai_free_reserve(
  text, text, integer, integer, integer, integer, integer, integer
) to service_role;
grant execute on function public.ai_free_settle(
  text, date, integer, integer, integer, integer
) to service_role;
grant execute on function public.ai_free_remaining(
  text, integer, integer, integer, integer
) to service_role;
