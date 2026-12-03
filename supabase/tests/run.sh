#!/usr/bin/env bash
# Applies migrations to an empty database and runs every SQL test.
# Usage: DATABASE_URL=postgres://postgres@localhost:5432/postgres supabase/tests/run.sh
set -euo pipefail
cd "$(dirname "$0")/.."
: "${DATABASE_URL:?set DATABASE_URL}"
PSQL=(psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q -tA)

# Plain Postgres (CI) needs the auth stand-in; a real Supabase database already has auth.users.
if [ "$("${PSQL[@]}" -tAc "select to_regclass('auth.users') is null")" = "t" ]; then
  "${PSQL[@]}" -f tests/setup/auth-stub.sql
fi
for migration in migrations/*.sql; do "${PSQL[@]}" -f "$migration"; done
"${PSQL[@]}" -f tests/setup/helpers.sql
for test in tests/rls/*.test.sql; do
  echo "# $test"
  "${PSQL[@]}" -f "$test" 2>&1 | sed -e 's/^psql:[^:]*:[0-9]*: NOTICE:  /  /' -e '/^$/d'
done
echo "All SQL tests passed."
