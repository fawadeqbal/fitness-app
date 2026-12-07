import { COACH_STYLES, type CoachStyle } from '@fitness/core';
import { SUPPORTED_LOCALES, type Locale } from '@fitness/i18n';
import { ListGroup, ListRow, SectionHeader, Segmented, Stack, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { HealthSettingsRow } from '@/features/health';
import { useSaveTrainingProfile, useTrainingProfile } from '@/features/plan';
import { saveLocale } from '@/lib/locale-preference';

import { useExportData } from '../hooks/use-account-actions';

/** Training: everything that changes your workouts and meals. */
export function TrainingSection() {
  const { t } = useTranslation();
  const router = useRouter();
  const profile = useTrainingProfile();
  const saveProfile = useSaveTrainingProfile();
  const setCoachStyle = (coachStyle: CoachStyle) =>
    profile.data && saveProfile.mutate({ ...profile.data, coachStyle });
  return (
    <Stack gap="xs">
      <SectionHeader title={t('you.training')} />
      <ListGroup>
        <ListRow
          isFlat
          icon="calendar"
          iconBadge="brand"
          title={t('you.editPlan')}
          {...(profile.data
            ? {
                value: t('you.editPlanValue', {
                  days: profile.data.trainingDays.length,
                  minutes: profile.data.sessionMinutes,
                }),
              }
            : {})}
          onPress={() => router.push({ pathname: '/onboarding', params: { mode: 'edit' } })}
        />
        <ListRow
          isFlat
          icon="gym"
          iconBadge="neutral"
          title={t('gymLibrary.kit.label')}
          onPress={() => router.push('/gym-kit')}
        />
        <ListRow
          isFlat
          icon="goal"
          iconBadge="eat"
          title={t('account.goals')}
          onPress={() => router.push('/eat/goals')}
        />
        <ListRow
          isFlat
          icon="challenge"
          iconBadge="xp"
          title={t('you.challenges')}
          onPress={() => router.push('/challenges')}
        />
      </ListGroup>
      {profile.data ? (
        <Segmented
          label={t('you.coachStyle')}
          options={COACH_STYLES.map((style) => ({
            value: style,
            label: t(`you.coachStyles.${style}`),
          }))}
          value={profile.data.coachStyle}
          onChange={setCoachStyle}
        />
      ) : null}
    </Stack>
  );
}

/** Reminders and health: the two settings that reach outside the app. */
export function RemindersHealthSection() {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <Stack gap="xs">
      <SectionHeader title={t('you.remindersHealth')} />
      <ListGroup>
        <ListRow
          isFlat
          icon="reminder"
          iconBadge="move"
          title={t('account.reminders')}
          onPress={() => router.push('/reminders')}
        />
        <HealthSettingsRow />
      </ListGroup>
    </Stack>
  );
}

/** App: language (and, later, appearance). */
export function AppSection() {
  const { t, i18n } = useTranslation();
  const setLanguage = (locale: Locale) => {
    saveLocale(locale);
    void i18n.changeLanguage(locale);
  };
  return (
    <Stack gap="xs">
      <SectionHeader title={t('you.app')} />
      <Segmented
        label={t('you.language')}
        options={SUPPORTED_LOCALES.map((locale) => ({
          value: locale,
          label: t(`you.languages.${locale}`),
        }))}
        value={i18n.language as Locale}
        onChange={setLanguage}
      />
    </Stack>
  );
}

/** Privacy and data: what we keep, a copy of it, and the licences. */
export function PrivacySection({ isOnline }: { isOnline: boolean }) {
  const { t } = useTranslation();
  const router = useRouter();
  const exportData = useExportData();
  return (
    <Stack gap="xs">
      <SectionHeader title={t('you.privacy')} />
      <ListGroup>
        <ListRow
          isFlat
          icon="shield"
          iconBadge="neutral"
          title={t('legal.privacy.open')}
          onPress={() => router.push('/privacy')}
        />
        <ListRow
          isFlat
          icon="download"
          iconBadge="neutral"
          title={t('you.export')}
          subtitle={isOnline ? t('you.exportSubtitle') : t('you.needsInternet')}
          {...(exportData.isPending ? { value: t('you.exportPreparing') } : {})}
          {...(isOnline
            ? { onPress: () => !exportData.isPending && exportData.mutate(t('you.exportTitle')) }
            : {})}
        />
        <ListRow
          isFlat
          icon="info"
          iconBadge="neutral"
          title={t('legal.licences.open')}
          onPress={() => router.push('/licences')}
        />
      </ListGroup>
      {exportData.isError ? (
        <Text variant="label" tone="danger" accessibilityRole="alert">
          {t('you.exportError')}
        </Text>
      ) : null}
    </Stack>
  );
}
