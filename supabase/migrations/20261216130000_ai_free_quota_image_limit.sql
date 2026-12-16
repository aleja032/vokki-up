-- Report the image-attempt limit as its own refusal.
--
-- Builds on 20261216120000_ai_free_quota.sql and only replaces
-- ai_free_reserve. The signature, the return type, the lock order and the
-- counters are unchanged. The one behavior change: an image request that is
-- out of image attempts, while the subject still has words and calls, gets
-- reason 'image' instead of 'subject'.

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

  if v_subject.words >= p_subject_words or v_subject.calls >= p_subject_calls then
    return query
      select 0, greatest(p_subject_words - v_subject.words, 0), 'subject'::text, v_day;
    return;
  end if;

  -- Checked after words and calls, so 'image' implies text is still possible
  -- for this subject.
  if v_image = 1 and v_subject.image_calls >= p_subject_image_calls then
    return query
      select 0, p_subject_words - v_subject.words, 'image'::text, v_day;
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

-- create or replace keeps the existing privileges; they are restated so the
-- lockdown does not depend on that.
revoke all on function public.ai_free_reserve(
  text, text, integer, integer, integer, integer, integer, integer
) from public, anon, authenticated;
grant execute on function public.ai_free_reserve(
  text, text, integer, integer, integer, integer, integer, integer
) to service_role;
