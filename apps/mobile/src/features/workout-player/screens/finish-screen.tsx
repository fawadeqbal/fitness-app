import { durationMin, predictSessionXp, totalVolumeKg } from '@fitness/core';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  MetricGrid,
  MetricTile,
  ProgressBar,
  Screen,
  Skeleton,
  Stack,
  Text,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useHealthAccess, useHealthTotalsToday } from '@/features/health';
import { useActivitySummary } from '@/features/progress';
import { now } from '@/lib/clock';

import { MusclesCard, RecordCard } from '../components/finish-highlights';
import { FinishRings } from '../components/finish-rings';
import { SharePanel } from '../components/share-panel';
import type { SessionWithSets } from '../api/workout-log-repository';
import { useSessionHighlights } from '../hooks/use-session-highlights';
import { useSession } from '../hooks/use-workout-log';

const SHORT_SESSION_SETS = 3;

/** Celebrates showing up: time, sets, volume and predicted XP (the server grants the real XP). */
export function FinishScreen({ sessionId }: { sessionId: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { data, isPending, isError, refetch } = useSession(sessionId);
  const goToday = () => router.replace('/');

  if (isPending) {
    return (
      <Screen>
        <Skeleton accessibilityLabel={t('common.loading')} lines={4} />
      </Screen>
    );
  }
  if (isError) {
    return (
      <Screen>
        <ErrorState
          message={t('errors.unknown')}
          retryLabel={t('common.retry')}
          onRetry={() => void refetch()}
        />
      </Screen>
    );
  }
  if (!data) {
    return (
      <Screen>
        <EmptyState
          icon="train"
          title={t('errors.notFound')}
          body={t('finish.body')}
          action={{ label: t('finish.done'), onPress: goToday }}
        />
      </Screen>
    );
  }

  return <FinishSummary sessionId={sessionId} data={data} onDone={goToday} />;
}

interface FinishSummaryProps {
  sessionId: string;
  data: SessionWithSets;
  onDone: () => void;
}

/** Time, sets, volume, records, muscles worked and XP, plus a card to share. */
function FinishSummary({ sessionId, data, onDone }: FinishSummaryProps) {
  const { t, i18n } = useTranslation();
  const { streak } = useActivitySummary();
  const [isSharing, setIsSharing] = useState(false);
  const { session, sets } = data;
  const locale = i18n.language === 'ur' ? 'ur' : 'en';
  const highlights = useSessionHighlights(sessionId, sets, locale);
  const record = highlights.records[0];
  const minutes = durationMin(session.startedAt, session.finishedAt ?? now());
  const volume = totalVolumeKg(sets);
  const xp = predictSessionXp(sets.length);
  const access = useHealthAccess();
  const totals = useHealthTotalsToday();
  const isEnergyShared =
    access.data?.availability === 'available' && access.data.granted.includes('activeCalories');
  const format = (value: number) => Math.round(value).toLocaleString(i18n.language);
  return (
    <Screen
      footer={
        <Stack gap="sm">
          {isSharing ? null : (
            <Button
              label={t('share.make')}
              variant="secondary"
              leadingIcon="send"
              onPress={() => setIsSharing(true)}
            />
          )}
          <Button label={t('finish.done')} size="lg" onPress={onDone} />
        </Stack>
      }
    >
      <Stack gap="xs" align="center">
        <FinishRings />
        <Text variant="display" align="center" accessibilityRole="header">
          {t('finish.title')}
        </Text>
        <Text variant="body" tone="secondary" align="center">
          {sets.length < SHORT_SESSION_SETS ? t('finish.shortSession') : t('finish.body')}
        </Text>
      </Stack>
      {isSharing ? (
        <SharePanel
          week={highlights.programWeek}
          title={record ? t('share.prTitle') : t('share.doneTitle')}
          subtitle={record ? highlights.nameOf(record.exerciseId) : undefined}
          facts={[
            { icon: 'timer', label: t('share.summary', { minutes, volume }) },
            { icon: 'streak', label: t('share.streak', { count: Math.max(1, streak) }) },
          ]}
          onClose={() => setIsSharing(false)}
        />
      ) : null}
      <MetricGrid>
        <MetricTile
          icon="timer"
          tone="brand"
          label={t('finish.duration')}
          value={format(minutes)}
        />
        <MetricTile icon="squat" tone="move" label={t('finish.volume')} value={format(volume)} />
        <MetricTile
          icon="checkCircle"
          tone="eat"
          label={t('finish.sets')}
          value={format(sets.length)}
        />
        {isEnergyShared ? (
          <MetricTile
            icon="bolt"
            tone="move"
            label={t('finish.activeEnergy')}
            value={format(totals.activeCalories ?? 0)}
            unit={t('units.kcal')}
            caption={t('finish.fromHealth')}
          />
        ) : null}
      </MetricGrid>
      {record ? <RecordCard record={record} name={highlights.nameOf(record.exerciseId)} /> : null}
      <XpCard xp={xp} />
      <MusclesCard primary={highlights.primary} secondary={highlights.secondary} />
    </Screen>
  );
}

/** The XP just earned, and how far the person is towards their next level. */
function XpCard({ xp }: { xp: number }) {
  const { t } = useTranslation();
  const { level } = useActivitySummary();
  return (
    <Card padding="md">
      <Stack direction="row" gap="sm" align="center" justify="between">
        <Text variant="bodyLargeStrong" accessibilityLabel={t('finish.xpA11y', { xp })}>
          {t('finish.xp', { xp })}
        </Text>
        <Text variant="callout" tone="tertiary">
          {t('today.level', { level: level.level })}
        </Text>
      </Stack>
      <ProgressBar
        tone="xp"
        thickness="lg"
        progress={level.xpIntoLevel / level.xpForNextLevel}
        accessibilityLabel={t('progress.stats.levelA11y', {
          level: level.level,
          into: level.xpIntoLevel,
          next: level.xpForNextLevel,
        })}
      />
    </Card>
  );
}
