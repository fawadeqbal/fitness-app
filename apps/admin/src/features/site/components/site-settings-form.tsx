import { zodResolver } from '@hookform/resolvers/zod';
import { SITE_LIMITS } from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { formatNumber } from '@/lib/format';
import { asMessageKey } from '@/lib/i18n';
import { Button, FormRow, FormStack, Panel, TextField } from '@/ui';

import { siteFormSchema, type SiteForm } from '../schemas';
import { SitePreview } from './site-preview';
import styles from './site.module.css';

interface SiteSettingsFormProps {
  initial: SiteForm;
  isSaving: boolean;
  failure: string | null;
  footnote: string | null;
  onSubmit: (values: SiteForm) => void;
}

export function SiteSettingsForm({
  initial,
  isSaving,
  failure,
  footnote,
  onSubmit,
}: SiteSettingsFormProps) {
  const { t, i18n } = useTranslation();
  const { register, control, handleSubmit, formState } = useForm<SiteForm>({
    resolver: zodResolver(siteFormSchema),
    defaultValues: initial,
  });
  const errors = formState.errors;
  const message = (text: string | undefined, max: number) =>
    text ? t(asMessageKey(text), { max: formatNumber(max, i18n.language as Locale) }) : undefined;
  const labelMax = SITE_LIMITS.downloadLabelMaxLength;
  const noteMax = SITE_LIMITS.downloadNoteMaxLength;

  return (
    <div className={styles.layout}>
      <Panel>
        <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate>
          <FormStack>
            <TextField
              label={t('site.fields.url')}
              hint={t('site.fields.urlHint')}
              type="url"
              inputMode="url"
              dir="ltr"
              autoComplete="off"
              spellCheck={false}
              error={message(errors.downloadUrl?.message, SITE_LIMITS.downloadUrlMaxLength)}
              {...register('downloadUrl')}
            />
            <FormRow>
              <TextField
                label={t('site.fields.labelEn')}
                error={message(errors.labelEn?.message, labelMax)}
                {...register('labelEn')}
              />
              <TextField
                label={t('site.fields.labelUr')}
                dir="rtl"
                lang="ur"
                error={message(errors.labelUr?.message, labelMax)}
                {...register('labelUr')}
              />
            </FormRow>
            <FormRow>
              <TextField
                label={t('site.fields.noteEn')}
                hint={t('site.fields.noteHint')}
                error={message(errors.noteEn?.message, noteMax)}
                {...register('noteEn')}
              />
              <TextField
                label={t('site.fields.noteUr')}
                dir="rtl"
                lang="ur"
                error={message(errors.noteUr?.message, noteMax)}
                {...register('noteUr')}
              />
            </FormRow>
            {failure ? (
              <p role="alert" className={styles.error}>
                {failure}
              </p>
            ) : null}
            <div className={styles.actions}>
              <span className={styles.target}>{footnote}</span>
              <Button type="submit" variant="primary" icon="check" disabled={isSaving}>
                {t('common.save')}
              </Button>
            </div>
          </FormStack>
        </form>
      </Panel>
      <Panel title={t('site.preview')}>
        <SitePreview control={control} />
      </Panel>
    </div>
  );
}
