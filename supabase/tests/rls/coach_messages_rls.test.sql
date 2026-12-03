-- Every RLS policy on coach_messages, including cross-user access and forged coach rows.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-00000000000a', 'a@example.test'),
  ('00000000-0000-4000-8000-00000000000b', 'b@example.test');

-- The Edge Function (table owner / service role) writes A's coach reply with a proposal.
insert into public.coach_messages (id, user_id, role, source, content, proposal, proposal_status)
  values ('30000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-00000000000a', 'coach', 'ai',
          'Let''s drop one set this week.', '{"change":{"kind":"scale_volume","setsDelta":-1},"reason":null}', 'pending');

-- A: writes own message (idempotent by client id), reads history, decides on the proposal.
select tests.authenticate_as('00000000-0000-4000-8000-00000000000a');
insert into public.coach_messages (id, role, source, content)
  values ('30000000-0000-4000-8000-000000000001', 'user', 'user', 'That was too hard');
insert into public.coach_messages (id, role, source, content)
  values ('30000000-0000-4000-8000-000000000001', 'user', 'user', 'That was too hard')
  on conflict (id) do nothing;
select tests.assert_equals((select count(*) from public.coach_messages), 2, 'owner reads own chat');
update public.coach_messages set proposal_status = 'accepted' where id = '30000000-0000-4000-8000-000000000002';
select tests.assert_equals((select count(*) from public.coach_messages where proposal_status = 'accepted'), 1,
  'owner accepts a proposal');
select tests.assert_fails($$insert into public.coach_messages (id, role, source, content)
  values ('30000000-0000-4000-8000-000000000009', 'coach', 'ai', 'forged')$$,
  'owner cannot forge a coach message');
select tests.assert_fails($$insert into public.coach_messages (id, role, source, content, proposal)
  values ('30000000-0000-4000-8000-000000000008', 'user', 'user', 'x', '{"change":{}}')$$,
  'owner cannot attach a proposal to own message');
select tests.assert_fails($$update public.coach_messages set content = 'rewritten'
  where id = '30000000-0000-4000-8000-000000000002'$$,
  'owner cannot rewrite what the coach said');
select tests.assert_fails($$update public.coach_messages set proposal = '{"change":{"kind":"adjust_rest","restSec":30}}'
  where id = '30000000-0000-4000-8000-000000000002'$$,
  'owner cannot change the proposal itself');
select tests.assert_fails($$insert into public.coach_messages (id, user_id, role, source, content)
  values ('30000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-00000000000b', 'user', 'user', 'x')$$,
  'owner cannot write into another user''s chat');

-- B: cannot see, decide on, or delete A's chat.
select tests.authenticate_as('00000000-0000-4000-8000-00000000000b');
select tests.assert_equals((select count(*) from public.coach_messages), 0, 'B cannot read A''s chat');
update public.coach_messages set proposal_status = 'rejected';
delete from public.coach_messages;

-- Anonymous: nothing.
select tests.as_anon();
select tests.assert_fails('select count(*) from public.coach_messages', 'anon cannot read coach messages');

reset role;
select tests.assert_equals((select count(*) from public.coach_messages where proposal_status = 'accepted'), 1,
  'A''s decision unchanged by B');
select tests.assert_equals((select count(*) from public.coach_messages), 2, 'A''s chat not deleted by B');

-- A clears history; deleting the account removes the rest.
select tests.authenticate_as('00000000-0000-4000-8000-00000000000a');
delete from public.coach_messages where role = 'user';
reset role;
select tests.assert_equals((select count(*) from public.coach_messages), 1, 'owner can clear own messages');
delete from auth.users where id = '00000000-0000-4000-8000-00000000000a';
select tests.assert_equals((select count(*) from public.coach_messages), 0, 'account deletion cascades to coach chat');

rollback;
