import { ListGroup, ListRow, SectionHeader, Stack, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { HealthSettingsRow } from '@/features/health';
import { useTrainingProfile } from '@/features/plan';

import { useExportData } from '../hooks/use-account-actions';

/** Training: everything that changes your workouts and meals. */
export function TrainingSection() {
  const { t } = useTranslation();
  const router = useRouter();
  const profile = useTrainingProfile();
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
          icon="coach"
          iconBadge="brand"
          title={t('you.coachStyle')}
          {...(profile.data ? { value: t(`you.coachStyles.${profile.data.coachStyle}`) } : {})}
          onPress={() => router.push('/coach-style')}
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
