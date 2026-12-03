-- Tiny assertion helpers for SQL tests (pgTAP-free, so they run on any Postgres 16).
-- Each test file runs in one transaction and rolls back, so tests never leave data behind.
create schema if not exists tests;
grant usage on schema tests to anon, authenticated;

-- Act as a signed-in user, the way PostgREST does: role + JWT claims for this transaction.
create or replace function tests.authenticate_as(user_id uuid)
returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', user_id, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
end;
$$;

create or replace function tests.as_anon()
returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  perform set_config('role', 'anon', true);
end;
$$;

create or replace function tests.assert_equals(actual bigint, expected bigint, description text)
returns void language plpgsql as $$
begin
  if actual is distinct from expected then
    raise exception 'FAIL: % (expected %, got %)', description, expected, actual;
  end if;
  raise notice 'ok - %', description;
end;
$$;

-- Passes when `statement` fails (RLS violation, permission denied, check constraint...).
create or replace function tests.assert_fails(statement text, description text)
returns void language plpgsql as $$
begin
  begin
    execute statement;
  exception when others then
    raise notice 'ok - % (%)', description, sqlerrm;
    return;
  end;
  raise exception 'FAIL: % (statement succeeded: %)', description, statement;
end;
$$;

grant execute on all functions in schema tests to anon, authenticated;
