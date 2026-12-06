-- Marketing site settings: the one row the public website reads and admins edit.
-- The website's Download buttons go to /download, which follows download_url, so staff can
-- point it at a new APK (or a store page later) without rebuilding the site.
-- Rulebook: RLS on every table, default deny. Anyone may read this row (it is shown on a
-- public page); only admins may change it, column by column; nobody may add or remove rows.

create table public.site_settings (
  -- Always true: a singleton row.
  id boolean primary key default true check (id),
  -- Empty means "not set yet": the website then uses its built-in fallback link.
  download_url text not null default '' check (
    download_url = ''
    or (download_url ~ '^https://[^\s/]+\.[^\s]+$' and char_length(download_url) <= 2048)
  ),
  download_label_en text not null default 'Download for Android'
    check (char_length(download_label_en) between 1 and 40),
  download_label_ur text not null default 'اینڈرائیڈ کے لیے ڈاؤن لوڈ کریں'
    check (char_length(download_label_ur) <= 40),
  -- The small line under the button, e.g. "Version 1.4 · 38 MB".
  download_note_en text not null default '' check (char_length(download_note_en) <= 120),
  download_note_ur text not null default '' check (char_length(download_note_ur) <= 120),
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id) values (true);

alter table public.site_settings enable row level security;

create policy "site_settings: anyone can read"
  on public.site_settings for select to anon, authenticated
  using (true);
create policy "site_settings: admins can update"
  on public.site_settings for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- Audit with a readable target ("edited the website download link"), not the row id.
create or replace function public.audit_site_settings_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.write_admin_audit('update', 'site_settings', 'download link');
  return null;
end;
$$;

create trigger site_settings_audit
  after update on public.site_settings
  for each row execute function public.audit_site_settings_change();

revoke all on public.site_settings from anon, authenticated;
grant select on public.site_settings to anon, authenticated;
grant update (download_url, download_label_en, download_label_ur, download_note_en, download_note_ur)
  on public.site_settings to authenticated;
revoke execute on function public.audit_site_settings_change() from public, anon, authenticated;
