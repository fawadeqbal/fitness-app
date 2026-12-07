-- "Export my data" now includes the person's Pro plan: every subscription they have had and every
-- gift of Pro staff gave them (rulebook: data export).
--
-- The Pro tables are closed to people (my_plan() reads them for the app), so export_my_plan()
-- reads them as their owner, strictly for the caller. It leaves out who gave or ended a gift
-- (staff ids identify other people) and the gift's reason, which the admin form promises only
-- admins see. Payment receipts stay with the payment provider, reached from Manage plan.
create or replace function public.export_my_plan()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
begin
  if caller is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'subscriptions', coalesce((
      select jsonb_agg(jsonb_build_object(
        'provider', s.provider,
        'planId', s.plan_id,
        'state', public.subscription_state(
          s.status, s.will_renew, s.period_ends_at, s.grace_ends_at, now()),
        'willRenew', s.will_renew,
        'startedAt', s.started_at,
        'periodEndsAt', s.period_ends_at,
        'graceEndsAt', s.grace_ends_at,
        'nextPlanId', s.next_plan_id,
        'nextChangeAt', s.next_change_at,
        'isTest', s.is_test
      ) order by s.started_at)
      from public.subscriptions s
      where s.user_id = caller
    ), '[]'::jsonb),
    'gifts', coalesce((
      select jsonb_agg(jsonb_build_object(
        'startsAt', g.starts_at,
        'endsAt', g.ends_at,
        'endedEarlyAt', g.ended_early_at
      ) order by g.starts_at)
      from public.pro_grants g
      where g.user_id = caller
    ), '[]'::jsonb)
  );
end;
$$;

-- Same as 20261207090000_export_my_account.sql, plus the plan.
create or replace function public.export_my_account()
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
begin
  if caller is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'profile', (
      select to_jsonb(p) - 'id'
      from public.profiles p
      where p.id = caller
    ),
    'coachMessages', coalesce((
      select jsonb_agg(to_jsonb(m) - 'user_id' order by m.created_at)
      from public.coach_messages m
      where m.user_id = caller
    ), '[]'::jsonb),
    'plan', public.export_my_plan()
  );
end;
$$;

revoke all on function public.export_my_plan() from public, anon;
grant execute on function public.export_my_plan() to authenticated;
revoke all on function public.export_my_account() from public, anon;
grant execute on function public.export_my_account() to authenticated;
