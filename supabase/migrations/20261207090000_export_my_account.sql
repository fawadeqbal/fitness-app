-- export_my_account(): the parts of a person's data that live only on the server (their profile
-- row and the whole coach chat, not just the latest messages the app keeps), for "Export my
-- data" (rulebook: data export). Everything else is exported from the phone's own copy, which
-- also holds what has not synced yet.
-- Runs as the caller (security invoker), so Row Level Security still decides what it can read.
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
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.export_my_account() from public, anon;
grant execute on function public.export_my_account() to authenticated;
