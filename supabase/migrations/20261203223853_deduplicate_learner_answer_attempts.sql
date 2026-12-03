-- Retain the existing RPC contract and legacy rows. Only submissions with
-- a client attempt ID participate in the per-learner retry constraint.
alter table app.answers add column client_attempt_id uuid;

create unique index answers_student_client_attempt_idx
  on app.answers (student_id, client_attempt_id)
  where client_attempt_id is not null;

create or replace function public.answers_add(p_token text, p_rows jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  sid uuid := app.student_for(p_token);
  inserted integer;
begin
  if jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) > 200 then
    raise exception 'bad_rows' using errcode = '22023';
  end if;

  insert into app.answers (
    student_id, question_id, module_id, lesson_id, selected, correct,
    seconds, mode, session_id, answered_at, client_attempt_id
  )
  select sid, left(row.question_id, 80), left(row.module_id, 40), left(row.lesson_id, 40),
         row.selected, row.correct, greatest(0, least(coalesce(row.seconds, 0), 36000)),
         row.mode, left(row.session_id, 60), least(coalesce(row.answered_at, now()), now()),
         row.client_attempt_id
  from jsonb_to_recordset(p_rows) as row(
    question_id text, module_id text, lesson_id text, selected jsonb, correct boolean,
    seconds integer, mode text, session_id text, answered_at timestamptz, client_attempt_id uuid
  )
  where row.question_id is not null and row.correct is not null
  on conflict (student_id, client_attempt_id) where client_attempt_id is not null do nothing;

  get diagnostics inserted = row_count;
  return inserted;
end;
$$;
