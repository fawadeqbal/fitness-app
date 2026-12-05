-- The exercise library columns: the seeded catalogue, facet checks, and who can read or edit it.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000ad', 'admin@example.test'),
  ('00000000-0000-4000-8000-00000000000a', 'a@example.test');
insert into public.staff_members (user_id) values ('00000000-0000-4000-8000-0000000000ad');

-- ---------------------------------------------------------------------------
-- The seed
-- ---------------------------------------------------------------------------
select tests.assert_equals((select count(distinct category) from public.exercises), 9, 'the seed covers every exercise type');
select tests.assert_equals((select count(*) from public.exercises where cardinality(steps_en) = 0), 0,
  'every seeded exercise has steps');
select tests.assert_equals((select count(*) from public.exercises where not is_published), 0, 'the seed is published');
select tests.assert_equals((select count(*) from public.exercises
  where id in ('pec-deck', 'barbell-curl', 'skull-crusher', 'cable-crunch', 'elliptical')), 5,
  'the common gym moves are seeded');

-- ---------------------------------------------------------------------------
-- An admin edits the library; the checks hold for them too
-- ---------------------------------------------------------------------------
select tests.authenticate_as('00000000-0000-4000-8000-0000000000ad');
insert into public.exercises (id, name_en, primary_muscles, category, pattern, kit, places, steps_en, mistakes, family)
  values ('test-draft-flow', 'Draft flow', '{abs}', 'yoga', 'flow', '{mat}', '{home}', '{"Breathe."}',
    '[{"title_en":"Rushing","fix_en":"Slow down."}]', 'test-flow');
update public.exercises set motion_id = 'squat-goblet' where id = 'test-draft-flow';
select tests.assert_equals((select count(*) from public.exercises where id = 'test-draft-flow'), 1, 'admin reads drafts');
select tests.assert_fails($$update public.exercises set category = 'dance' where id = 'test-draft-flow'$$,
  'unknown categories are rejected');
select tests.assert_fails($$update public.exercises set pattern = 'wiggle' where id = 'test-draft-flow'$$,
  'unknown movement patterns are rejected');
select tests.assert_fails($$update public.exercises set kit = '{hovercraft}' where id = 'test-draft-flow'$$,
  'unknown kit is rejected');
select tests.assert_fails($$update public.exercises set places = '{}' where id = 'test-draft-flow'$$,
  'an exercise needs at least one place');
select tests.assert_fails($$update public.exercises set steps_en = '{""}' where id = 'test-draft-flow'$$,
  'empty steps are rejected');
select tests.assert_fails($$update public.exercises set mistakes = '[{"title_en":"No fix"}]' where id = 'test-draft-flow'$$,
  'a mistake needs a fix');
select tests.assert_fails($$update public.exercises set mistakes = '{"title_en":"x"}' where id = 'test-draft-flow'$$,
  'mistakes must be a list');
select tests.assert_fails($$update public.exercises set motion_id = 'Not A Slug' where id = 'test-draft-flow'$$,
  'motion ids must be slugs');

-- ---------------------------------------------------------------------------
-- A normal user reads published rows only and cannot edit any of them
-- ---------------------------------------------------------------------------
select tests.authenticate_as('00000000-0000-4000-8000-00000000000a');
select tests.assert_equals((select count(*) from public.exercises where id = 'test-draft-flow'), 0,
  'users cannot read drafts');
update public.exercises set steps_en = '{"hacked"}', motion_id = 'hacked' where id = 'push-up';
select tests.assert_fails($$insert into public.exercises (id, name_en, primary_muscles) values ('fake-flow', 'x', '{abs}')$$,
  'users cannot add exercises');

select tests.authenticate_as('00000000-0000-4000-8000-0000000000ad');
select tests.assert_equals((select count(*) from public.exercises where id = 'push-up' and motion_id = 'push-up'), 1,
  'a user''s update changes nothing');

select tests.as_anon();
select tests.assert_fails('select count(*) from public.exercises', 'anonymous visitors cannot read the library');

reset role;

rollback;
