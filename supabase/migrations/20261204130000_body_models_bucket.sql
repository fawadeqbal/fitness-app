-- ---------------------------------------------------------------------------
-- body-models: the 3D body files the app downloads once and keeps on the phone
-- (packages/body3d/src/models.ts names them `<id>@<version>.json`). Public read, because the
-- body is the same for everyone and holds no personal data; only the service role uploads.
-- Plain Postgres (CI) has no storage schema, so this is skipped there.
-- ---------------------------------------------------------------------------
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('body-models', 'body-models', true, 52428800, array['application/json'])
    on conflict (id) do update
      set public = excluded.public,
          file_size_limit = excluded.file_size_limit,
          allowed_mime_types = excluded.allowed_mime_types;
  end if;
end;
$$;
