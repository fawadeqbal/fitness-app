-- Marketing site settings: the public can read the single row, only admins can change it,
-- and nobody can add, delete or forge rows or audit entries.
begin;

truncate public.admin_audit_log;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000ad', 'admin@example.test'),
  ('00000000-0000-4000-8000-00000000000a', 'a@example.test');
insert into public.staff_members (user_id) values ('00000000-0000-4000-8000-0000000000ad');

-- ---------------------------------------------------------------------------
-- Visitors (the public website uses the anon key)
-- ---------------------------------------------------------------------------
select tests.as_anon();
select tests.assert_equals((select count(*) from public.site_settings), 1, 'anon can read the settings row');
select tests.assert_equals((select count(*) from public.site_settings where download_label_en = 'Download for Android'), 1,
  'the row starts with the default button text');
select tests.assert_fails($$update public.site_settings set download_url = 'https://evil.example/app.apk'$$,
  'anon cannot change the download link');
select tests.assert_fails($$insert into public.site_settings (id) values (true)$$, 'anon cannot add a row');
select tests.assert_fails($$delete from public.site_settings$$, 'anon cannot delete the row');

-- ---------------------------------------------------------------------------
-- A signed-in user who is not an admin
-- ---------------------------------------------------------------------------
select tests.authenticate_as('00000000-0000-4000-8000-00000000000a');
select tests.assert_equals((select count(*) from public.site_settings), 1, 'A can read the settings row');
update public.site_settings set download_url = 'https://evil.example/app.apk';
select tests.assert_fails($$insert into public.site_settings (id) values (true)$$, 'A cannot add a row');
select tests.assert_fails($$delete from public.site_settings$$, 'A cannot delete the row');
select tests.assert_fails($$update public.site_settings set updated_at = now() - interval '1 year'$$,
  'A cannot write updated_at');

-- ---------------------------------------------------------------------------
-- The admin
-- ---------------------------------------------------------------------------
select tests.authenticate_as('00000000-0000-4000-8000-0000000000ad');
update public.site_settings
  set download_url = 'https://github.com/example/app/releases/download/v1.4.0/app.apk',
      download_note_en = 'Version 1.4 · 38 MB';
select tests.assert_equals((select count(*) from public.site_settings
  where download_url like 'https://github.com/%' and download_note_en = 'Version 1.4 · 38 MB'), 1,
  'admin can change the download link and note');
select tests.assert_fails($$update public.site_settings set download_url = 'http://insecure.example/app.apk'$$,
  'the link must be https');
select tests.assert_fails($$update public.site_settings set download_url = 'javascript:alert(1)'$$,
  'script links are rejected');
select tests.assert_fails($$update public.site_settings set download_label_en = ''$$,
  'the English button text cannot be empty');
select tests.assert_fails($$update public.site_settings set download_note_en = repeat('x', 121)$$,
  'the note has a length limit');
select tests.assert_fails($$update public.site_settings set id = false$$, 'admin cannot change the row id');
select tests.assert_fails($$insert into public.site_settings (id) values (true)$$, 'admin cannot add a second row');
select tests.assert_fails($$delete from public.site_settings$$, 'admin cannot delete the row');
update public.site_settings set download_url = '';
select tests.assert_equals((select count(*) from public.site_settings where download_url = ''), 1,
  'admin can clear the link (the site falls back to its default)');

reset role;
select tests.assert_equals((select count(*) from public.admin_audit_log
  where target_type = 'site_settings' and target_id = 'download link'
    and actor_id = '00000000-0000-4000-8000-0000000000ad'), 2,
  'admin changes are audited, A''s ignored update is not');
select tests.assert_equals((select count(*) from public.site_settings where download_url like '%evil%'), 0,
  'A could not change the link');

rollback;
