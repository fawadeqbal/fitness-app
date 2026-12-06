import type { Locale } from '@fitness/i18n';
import { useTranslation } from 'react-i18next';

import { formatDate } from '@/lib/format';
import { asMessageKey } from '@/lib/i18n';
import { ErrorState, LoadingState, PageHeader, Panel, Stack, useToast } from '@/ui';

import { SiteSettingsForm } from '../components/site-settings-form';
import { useSaveSiteSettings, useSiteSettings } from '../hooks/use-site-settings';
import { fromSiteForm, toSiteForm } from '../schemas';

/** The public website's Download link and button text. One row, one Save. */
export function SiteSettingsScreen() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const settings = useSiteSettings();
  const save = useSaveSiteSettings();
  const toast = useToast();
  const current = settings.data;

  return (
    <Stack>
      <PageHeader title={t('site.title')} description={t('site.description')} />
      {settings.isPending ? (
        <Panel>
          <LoadingState />
        </Panel>
      ) : null}
      {settings.isError ? (
        <Panel>
          <ErrorState
            message={t(asMessageKey(settings.error.messageKey))}
            onRetry={() => void settings.refetch()}
          />
        </Panel>
      ) : null}
      {current ? (
        <SiteSettingsForm
          // Remount after a save or an undo so the fields show what is stored.
          key={current.updatedAt ?? 'never'}
          initial={toSiteForm(current)}
          isSaving={save.isPending}
          failure={save.error ? t(asMessageKey(save.error.messageKey)) : null}
          footnote={
            current.updatedAt === null
              ? null
              : t('site.lastChanged', { when: formatDate(current.updatedAt, locale) })
          }
          onSubmit={(values) =>
            save.mutate(fromSiteForm(values), {
              onSuccess: () =>
                toast({
                  message: t('site.savedToast'),
                  onUndo: () => save.mutate(current),
                }),
            })
          }
        />
      ) : null}
    </Stack>
  );
}
