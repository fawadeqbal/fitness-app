import { Card, SectionHeader, Stack, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useChallenges } from '../hooks/use-challenges';
import { ChallengeRow } from './challenge-row';

/** Today: progress on joined challenges, or a nudge to join one. */
export function ChallengesCard() {
  const { t } = useTranslation();
  const router = useRouter();
  const { views, isPending } = useChallenges();
  if (isPending) return null;
  const joined = views.filter((view) => view.joinId !== null && view.progress.status !== 'ended');
  return (
    <Stack gap="sm">
      <SectionHeader
        title={t('motivation.challenges.cardTitle')}
        action={{
          label: t('motivation.challenges.browse'),
          onPress: () => router.push('/challenges'),
        }}
      />
      {joined.length === 0 ? (
        <Card>
          <Text variant="callout" tone="tertiary">
            {t('motivation.challenges.noneJoined')}
          </Text>
        </Card>
      ) : (
        joined.map((view) => <ChallengeRow key={view.challenge.id} view={view} />)
      )}
    </Stack>
  );
}
