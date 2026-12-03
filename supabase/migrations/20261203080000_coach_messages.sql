-- AI coach chat history (product plan: coach_messages).
-- People write only their own `user` messages. Coach replies and proposals are written by the
-- `coach` Edge Function with the service role, so nobody can forge a coach message or a plan
-- change. The only thing a person can change on a coach message is their decision on its
-- proposal (column-level grant below).

create table public.coach_messages (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'coach')),
  source text not null check (source in ('user', 'ai', 'rules')),
  content text check (content is null or char_length(content) <= 4000),
  topic text check (topic is null or char_length(topic) <= 40),
  safety_flags text[] not null default '{}',
  proposal jsonb check (proposal is null or jsonb_typeof(proposal) = 'object'),
  proposal_status text check (proposal_status in ('pending', 'accepted', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (role = 'coach' or (source = 'user' and proposal is null and proposal_status is null)),
  check (content is not null or topic is not null)
);

create index coach_messages_user_created_idx on public.coach_messages (user_id, created_at desc);

alter table public.coach_messages enable row level security;

create policy "coach_messages: owner can read"
  on public.coach_messages for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "coach_messages: owner can write own messages"
  on public.coach_messages for insert to authenticated
  with check ((select auth.uid()) = user_id and role = 'user');

create policy "coach_messages: owner can decide on a proposal"
  on public.coach_messages for update to authenticated
  using ((select auth.uid()) = user_id and role = 'coach' and proposal is not null)
  with check ((select auth.uid()) = user_id);

create policy "coach_messages: owner can clear history"
  on public.coach_messages for delete to authenticated
  using ((select auth.uid()) = user_id);

create trigger coach_messages_set_updated_at
  before update on public.coach_messages
  for each row execute function public.set_updated_at();

revoke all on public.coach_messages from anon;
grant select, insert, delete on public.coach_messages to authenticated;
grant update (proposal_status) on public.coach_messages to authenticated;
