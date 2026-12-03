\set ON_ERROR_STOP on
begin;

do $$
begin
  if current_database() <> 'almanac_answer_fixture' then
    raise exception 'Use the isolated Almanac answer fixture database';
  end if;
end;
$$;

create schema app;
create role almanac_fixture_learner nologin;
create function app.student_for(p_token text) returns uuid
language plpgsql set search_path = ''
as $$
begin
  case p_token
    when 'learner-a' then return 'a0000000-0000-4000-8000-000000000001';
    when 'learner-b' then return 'b0000000-0000-4000-8000-000000000001';
    else raise exception 'not_signed_in' using errcode = '28000';
  end case;
end;
$$;
create table app.answers (
  student_id uuid not null, question_id text not null, module_id text, lesson_id text,
  selected jsonb, correct boolean not null, seconds integer, mode text,
  session_id text, answered_at timestamptz not null
);
alter table app.answers enable row level security;
insert into app.answers (student_id, question_id, correct, answered_at)
select app.student_for('learner-a'), 'historical', true, now() from generate_series(1, 2);
create function public.answers_add(p_token text, p_rows jsonb) returns integer
language sql security definer set search_path = '' as $$select 0$$;
revoke all on function public.answers_add(text, jsonb) from public;
grant execute on function public.answers_add(text, jsonb) to almanac_fixture_learner;

\ir ../supabase/migrations/20261203223853_deduplicate_learner_answer_attempts.sql

set local role almanac_fixture_learner;
do $$
declare
  submission jsonb := '{"question_id":"fixture","correct":true,"client_attempt_id":"00000000-0000-4000-8000-000000000002"}';
begin
  if public.answers_add('learner-a', jsonb_build_array(submission)) <> 1 then
    raise exception 'First submission was not recorded';
  end if;
  if public.answers_add('learner-a', jsonb_build_array(submission, submission)) <> 0 then
    raise exception 'Retry inserted a duplicate';
  end if;
  if public.answers_add('learner-b', jsonb_build_array(submission)) <> 1 then
    raise exception 'One learner blocked another learner''s attempt';
  end if;
  if public.answers_add('learner-a', jsonb_build_array(submission - 'client_attempt_id')) <> 1 then
    raise exception 'Legacy submission stopped working';
  end if;
  begin
    perform public.answers_add('invalid-session', jsonb_build_array(submission));
    raise exception 'Invalid learner session was accepted';
  exception when invalid_authorization_specification then
    null;
  end;
end;
$$;
reset role;

do $$
begin
  if (select count(*) from app.answers where question_id = 'historical') <> 2
    or (select count(*) from app.answers where client_attempt_id is not null) <> 2
    or has_table_privilege('almanac_fixture_learner', 'app.answers', 'SELECT') then
    raise exception 'History, learner separation or private table access changed';
  end if;
end;
$$;

rollback;
