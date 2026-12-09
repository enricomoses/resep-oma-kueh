-- AI Chat QA & Observability table (public.chats) with owner-only RLS
-- and least-privilege SECURITY DEFINER log writer RPC.
begin;

create table public.chats (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique,
  session_id uuid,
  branch_id uuid references public.branches(id) on delete set null,
  user_message text not null check (length(trim(user_message)) between 1 and 1000),
  assistant_response text not null check (length(trim(assistant_response)) between 1 and 4000),
  operation text not null check (length(trim(operation)) between 1 and 60),
  source_type text not null check (length(trim(source_type)) between 1 and 40),
  model_name text check (model_name is null or length(trim(model_name)) between 1 and 80),
  tool_calls_count smallint not null default 0 check (tool_calls_count between 0 and 20),
  tools_used text[] not null default '{}' check (coalesce(array_length(tools_used, 1), 0) <= 20),
  response_status text not null default 'ok' check (response_status in ('ok', 'refused', 'error')),
  duration_ms integer not null default 0 check (duration_ms between 0 and 120000),
  review_status text not null default 'unreviewed' check (
    review_status in ('unreviewed', 'good', 'needs_improvement', 'flagged')
  ),
  review_note text check (
    review_note is null
    or (
      length(review_note) <= 1000
      and review_note !~* '(javascript:|vbscript:|data:text/html|<[/!A-Za-z])'
    )
  ),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.chats enable row level security;

create index chats_created_at_idx on public.chats(created_at desc, id desc);
create index chats_review_status_idx on public.chats(review_status, created_at desc);
create index chats_branch_id_idx on public.chats(branch_id, created_at desc);
create index chats_session_id_idx on public.chats(session_id, created_at asc) where session_id is not null;

create trigger bakery_touch_chats
  before update on public.chats
  for each row execute function bakery_private.touch_and_preserve_identity();

-- Zero public read access; only authenticated owners may inspect, review, or delete logs.
revoke all on public.chats from public, anon, authenticated;
grant select, update, delete on public.chats to authenticated;

create policy owner_manage on public.chats
  for all to authenticated
  using ((select bakery_private.is_owner()))
  with check ((select bakery_private.is_owner()));

-- Dedicated write-only RPC for POST /api/chat (no SELECT leak, no service_role key needed).
create function public.record_chat_log(
  p_request_id uuid,
  p_session_id uuid,
  p_branch_id uuid,
  p_user_message text,
  p_assistant_response text,
  p_operation text,
  p_source_type text,
  p_model_name text,
  p_tool_calls_count smallint,
  p_tools_used text[],
  p_response_status text,
  p_duration_ms integer
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_branch_id uuid := null;
  v_user_message text := left(trim(coalesce(p_user_message, '')), 1000);
  v_assistant_response text := left(trim(coalesce(p_assistant_response, '')), 4000);
  v_operation text := left(trim(coalesce(p_operation, 'general_assistant')), 60);
  v_source_type text := left(trim(coalesce(p_source_type, 'general')), 40);
  v_model_name text := nullif(left(trim(coalesce(p_model_name, '')), 80), '');
  v_tool_calls smallint := greatest(0, least(coalesce(p_tool_calls_count, 0), 20));
  v_tools_used text[] := coalesce(p_tools_used[1:20], '{}');
  v_response_status text := case
    when p_response_status in ('ok', 'refused', 'error') then p_response_status
    else 'ok'
  end;
  v_duration_ms integer := greatest(0, least(coalesce(p_duration_ms, 0), 120000));
begin
  if p_request_id is null or length(v_user_message) = 0 or length(v_assistant_response) = 0 then
    return;
  end if;

  if p_branch_id is not null then
    select b.id into v_branch_id
    from public.branches b
    where b.id = p_branch_id
    limit 1;
  end if;

  insert into public.chats (
    request_id,
    session_id,
    branch_id,
    user_message,
    assistant_response,
    operation,
    source_type,
    model_name,
    tool_calls_count,
    tools_used,
    response_status,
    duration_ms
  ) values (
    p_request_id,
    p_session_id,
    v_branch_id,
    v_user_message,
    v_assistant_response,
    v_operation,
    v_source_type,
    v_model_name,
    v_tool_calls,
    v_tools_used,
    v_response_status,
    v_duration_ms
  )
  on conflict (request_id) do nothing;
end;
$$;

revoke all on function public.record_chat_log(
  uuid, uuid, uuid, text, text, text, text, text, smallint, text[], text, integer
) from public, anon, authenticated;

grant execute on function public.record_chat_log(
  uuid, uuid, uuid, text, text, text, text, text, smallint, text[], text, integer
) to anon, authenticated;

notify pgrst, 'reload schema';
commit;
