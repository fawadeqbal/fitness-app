-- Suspended users can still read their nutrition and progress data, but cannot add or change it.
-- Restrictive policies AND with the owner-only policies from 20261203100000_nutrition_progress.sql.
do $$
declare
  t text;
begin
  foreach t in array array['meal_logs', 'water_logs', 'weight_logs', 'nutrition_goals', 'challenge_joins'] loop
    execute format(
      'create policy %I on public.%I as restrictive for insert to authenticated
         with check (not (select public.is_suspended()))',
      t || ': suspended users cannot insert', t);
    execute format(
      'create policy %I on public.%I as restrictive for update to authenticated
         using (not (select public.is_suspended()))',
      t || ': suspended users cannot update', t);
  end loop;
end
$$;
