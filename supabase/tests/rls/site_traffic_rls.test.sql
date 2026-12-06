-- Marketing-site traffic: nobody reads or writes raw visits from the client; the track
-- function records them; only admins see the aggregates.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000ad', 'admin@example.test'),
  ('00000000-0000-4000-8000-00000000000a', 'a@example.test')
on conflict do nothing;
insert into public.staff_members (user_id) values ('00000000-0000-4000-8000-0000000000ad')
on conflict do nothing;

-- The track function runs as the service role; here the database owner stands in for it.
do $$
begin
  perform public.record_site_visit('view', '/', 'en', repeat('a', 64), 'search', 'www.google.com',
    '', '', '', 'PK', 'Lahore', 'mobile', 'android');
  perform public.record_site_visit('download', '/download/', 'en', repeat('a', 64), 'search', 'www.google.com',
    '', '', '', 'PK', 'Lahore', 'mobile', 'android');
  perform public.record_site_visit('view', '/ur/', 'ur', repeat('b', 64), 'campaign', 'l.facebook.com',
    'facebook', 'paid', 'ramadan', 'PK', 'Karachi', 'mobile', 'android');
  perform public.record_site_visit('view', '/', 'en', repeat('c', 64), 'direct', '',
    '', '', '', 'GB', 'London', 'desktop', 'windows');
  perform public.record_site_visit('view', '/', 'en', repeat('c', 64), 'direct', '',
    '', '', '', 'GB', 'London', 'desktop', 'windows');
end;
$$;
-- Yesterday's visit by the same browser counts as another visitor-day.
insert into public.site_visits (occurred_at, kind, path, locale, visitor_hash, source, device, os)
values (now() - interval '1 day', 'view', '/', 'en', repeat('a', 64), 'direct', 'mobile', 'android');

select tests.assert_equals((select count(*) from public.site_visits), 6, 'the track function records visits');
select tests.assert_fails($$select public.record_site_visit('view', '/', 'en', 'not-a-hash', 'direct', '', '', '', '', '', '', 'mobile', 'android')$$,
  'a malformed visitor hash is refused');
select tests.assert_fails($$select public.record_site_visit('view', '/<script>', 'en', repeat('d', 64), 'direct', '', '', '', '', '', '', 'mobile', 'android')$$,
  'a path outside the site alphabet is refused');
select tests.assert_fails($$select public.record_site_visit('view', '/', 'en', repeat('d', 64), 'direct', '', '', '', '', 'Pakistan', '', 'mobile', 'android')$$,
  'country must be a two-letter code');

-- Flood guard: the 121st event in an hour from one visitor is dropped.
insert into public.site_visits (kind, path, locale, visitor_hash, source, device, os)
select 'view', '/', 'en', repeat('f', 64), 'direct', 'mobile', 'android' from generate_series(1, 120);
select tests.assert_equals(
  (select public.record_site_visit('view', '/', 'en', repeat('f', 64), 'direct', '', '', '', '', '', '', 'mobile', 'android'))::int,
  0, 'a visitor over 120 events an hour is not recorded');
delete from public.site_visits where visitor_hash = repeat('f', 64);

-- Both accounts signed up today (profiles come from the auth trigger); A uses the app in Urdu.
insert into public.profiles (id, locale) values ('00000000-0000-4000-8000-00000000000a', 'ur')
on conflict (id) do update set locale = 'ur', created_at = now();

-- ---------------------------------------------------------------------------
-- Visitors and normal users
-- ---------------------------------------------------------------------------
select tests.as_anon();
select tests.assert_fails($$select count(*) from public.site_visits$$, 'anon cannot read visits');
select tests.assert_fails($$insert into public.site_visits (kind, path, locale, visitor_hash, source, device, os)
  values ('view', '/', 'en', repeat('e', 64), 'direct', 'mobile', 'android')$$, 'anon cannot write visits directly');
select tests.assert_fails($$select public.record_site_visit('view', '/', 'en', repeat('e', 64), 'direct', '', '', '', '', '', '', 'mobile', 'android')$$,
  'anon cannot call the recorder');
select tests.assert_fails($$select public.admin_traffic(now(), 30)$$, 'anon cannot read traffic');

select tests.authenticate_as('00000000-0000-4000-8000-00000000000a');
select tests.assert_fails($$select count(*) from public.site_visits$$, 'a user cannot read visits');
select tests.assert_fails($$delete from public.site_visits$$, 'a user cannot delete visits');
select tests.assert_fails($$select public.record_site_visit('view', '/', 'en', repeat('e', 64), 'direct', '', '', '', '', '', '', 'mobile', 'android')$$,
  'a user cannot call the recorder');
select tests.assert_fails($$select public.admin_traffic(now(), 30)$$, 'a user cannot read traffic');

-- ---------------------------------------------------------------------------
-- Admin
-- ---------------------------------------------------------------------------
select tests.authenticate_as('00000000-0000-4000-8000-0000000000ad');
select tests.assert_fails($$select count(*) from public.site_visits$$, 'even an admin reads aggregates only');
select tests.assert_fails($$select public.admin_traffic(now(), 0)$$, 'the window must be 1 to 365 days');

create temporary table t as select public.admin_traffic(now() + interval '1 minute', 7) as r;
select tests.assert_equals((select (r->'totals'->>'views')::int from t), 5, 'views in the window');
select tests.assert_equals((select (r->'totals'->>'visitors')::int from t), 4, 'unique visitors per day, summed');
select tests.assert_equals((select (r->'totals'->>'downloads')::int from t), 1, 'download clicks');
select tests.assert_equals((select (r->'totals'->>'signups')::int from t), 2, 'sign-ups in the window');
select tests.assert_equals((select jsonb_array_length(r->'daily') from t), 7, 'one row per day');
select tests.assert_equals(
  (select (c->>'visitors')::int from t, jsonb_array_elements(r->'countries') c where c->>'code' = 'PK'), 2,
  'Pakistan: two visitors today');
select tests.assert_equals(
  (select (c->>'downloads')::int from t, jsonb_array_elements(r->'countries') c where c->>'code' = 'PK'), 1,
  'Pakistan: one of them downloaded');
select tests.assert_equals(
  (select count(*) from t, jsonb_array_elements(r->'campaigns') c where c->>'campaign' = 'ramadan'), 1,
  'campaigns from UTM tags');
select tests.assert_equals(
  (select (l->>'signups')::int from t, jsonb_array_elements(r->'languages') l where l->>'locale' = 'ur'), 1,
  'sign-ups by app language');
select tests.assert_equals(
  (select (c->>'visitors')::int from t, jsonb_array_elements(r->'cities') c where c->>'city' = 'London'), 1,
  'a visitor with two views is one visitor');

rollback;
