// Prints the SQL that seeds the exercise library from the app's bundled catalogue, so the
// starter library the app ships offline and the one admins edit start out the same.
// Usage: node supabase/scripts/exercise-seed.mjs > seed.sql
import { readFileSync } from 'node:fs';

const rows = JSON.parse(
  readFileSync(
    new URL('../../apps/mobile/src/features/library/api/exercise-catalogue.json', import.meta.url),
    'utf8',
  ),
);
const text = (s) => (s === null ? 'null' : `'${String(s).replaceAll("'", "''")}'`);
const arr = (a) => `array[${a.map(text).join(', ')}]::text[]`;
const json = (v) => `${text(JSON.stringify(v))}::jsonb`;
const COLUMNS = [
  'id',
  'name_en',
  'name_ur',
  'tip_en',
  'tip_ur',
  'primary_muscles',
  'secondary_muscles',
  'equipment',
  'category',
  'pattern',
  'kit',
  'places',
  'level',
  'set_kind',
  'steps_en',
  'steps_ur',
  'mistakes',
  'family',
  'motion_id',
  'is_published',
];
const value = (row, col) =>
  Array.isArray(row[col]) && col !== 'mistakes'
    ? arr(row[col])
    : col === 'mistakes'
      ? json(row[col])
      : typeof row[col] === 'boolean'
        ? String(row[col])
        : text(row[col]);

const values = rows.map((row) => `  (${COLUMNS.map((c) => value(row, c)).join(', ')})`).join(',\n');
// Existing rows keep every admin edit; only the new library columns are filled in, and only
// while they are still empty.
const fill = [
  'category',
  'pattern',
  'kit',
  'places',
  'steps_en',
  'steps_ur',
  'mistakes',
  'family',
  'motion_id',
]
  .map((c) => `  ${c} = case when e.steps_en = '{}' then excluded.${c} else e.${c} end`)
  .join(',\n');
process.stdout.write(
  `insert into public.exercises as e (${COLUMNS.join(', ')}) values\n${values}\non conflict (id) do update set\n${fill};\n`,
);
