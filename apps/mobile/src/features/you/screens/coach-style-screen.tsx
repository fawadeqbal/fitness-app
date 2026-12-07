import { COACH_STYLES, type CoachStyle } from '@fitness/core';
import {
  Card,
  ChoiceTile,
  EmptyState,
  ErrorState,
  IconBadge,
  Screen,
  SectionHeader,
  Skeleton,
  Stack,
  Text,
  type IconName,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useSaveTrainingProfile, useTrainingProfile } from '@/features/plan';

const STYLE_ICON: Readonly<Record<CoachStyle, IconName>> = {
  calm: 'mindful',
  hype: 'bolt',
  data: 'progress',
};

/** Coach style: pick how the coach talks, and hear how the picked style sounds. */
export function CoachStyleScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const profile = useTrainingProfile();
  const saveProfile = useSaveTrainingProfile();
  const pick = (coachStyle: CoachStyle) =>
    profile.data && saveProfile.mutate({ ...profile.data, coachStyle });

  const content = profile.isPending ? (
    <Skeleton accessibilityLabel={t('common.loading')} lines={6} />
  ) : profile.isError ? (
    <ErrorState
      message={t('you.coachStyleError')}
      retryLabel={t('common.retry')}
      onRetry={() => void profile.refetch()}
    />
  ) : !profile.data ? (
    <EmptyState
      icon="coach"
      title={t('you.coachStyle')}
      body={t('you.coachStyleEmpty')}
      action={{
        label: t('you.editPlan'),
        onPress: () => router.push({ pathname: '/onboarding', params: { mode: 'edit' } }),
      }}
    />
  ) : (
    <>
      <Stack gap="sm" accessibilityRole="radiogroup">
        {COACH_STYLES.map((style) => (
          <ChoiceTile
            key={style}
            layout="row"
            icon={STYLE_ICON[style]}
            title={t(`you.coachStyles.${style}`)}
            subtitle={t(`you.coachStyleNotes.${style}`)}
            isSelected={profile.data?.coachStyle === style}
            onPress={() => pick(style)}
          />
        ))}
      </Stack>
      <Stack gap="xs">
        <SectionHeader title={t('you.coachStyleHow')} />
        <Card>
          <Stack direction="row" gap="sm" align="start">
            <IconBadge icon="coach" tone="brand" />
            <Stack grow>
              <Text variant="body" accessibilityLiveRegion="polite">
                {t(`you.coachStyleSamples.${profile.data.coachStyle}`)}
              </Text>
            </Stack>
          </Stack>
        </Card>
      </Stack>
    </>
  );

  return (
    <Screen title={t('you.coachStyle')} onBack={router.back} backLabel={t('common.back')}>
      <Text variant="callout" tone="secondary">
        {t('you.coachStyleIntro')}
      </Text>
      {content}
    </Screen>
  );
}
