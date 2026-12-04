import { MOODS, moodKey, readinessBand, readinessScore, type Mood } from '@fitness/core';
import {
  Card,
  ChoiceTile,
  CoachMark,
  ProgressRing,
  Stack,
  Text,
  type IconName,
  type RingTone,
} from '@fitness/ui';
import { useTranslation } from 'react-i18next';

const MOOD_ICON: Readonly<Record<Mood, IconName>> = {
  0: 'moodRough',
  1: 'moodLow',
  2: 'moodOkay',
  3: 'moodGood',
  4: 'moodGreat',
};
const BAND_TONE = { ready: 'success', steady: 'xp', easy: 'move' } as const satisfies Record<
  string,
  RingTone
>;
const RING_DIAMETER = 64;
const RING_STROKE = 7;
const PERCENT = 100;

interface CheckInCardProps {
  mood: Mood | null;
  sessionsLast48h: number;
  onMood: (mood: Mood) => void;
}

/** How do you feel? The answer tunes today's plan and gives a readiness nudge. */
export function CheckInCard({ mood, sessionsLast48h, onMood }: CheckInCardProps) {
  const { t } = useTranslation();
  const score = mood === null ? null : readinessScore(mood, sessionsLast48h);
  const band = score === null ? null : readinessBand(score);
  return (
    <Card>
      <Stack gap="md">
        <Stack direction="row" gap="lg" align="center">
          <ProgressRing
            rings={[
              {
                progress: score === null ? 0 : score / PERCENT,
                tone: band ? BAND_TONE[band] : 'brand',
              },
            ]}
            diameter={RING_DIAMETER}
            strokeWidth={RING_STROKE}
            accessibilityLabel={
              score === null ? t('checkIn.readinessUnknown') : t('checkIn.readinessA11y', { score })
            }
          >
            <Text variant="bodyLargeStrong">{score === null ? '–' : String(score)}</Text>
          </ProgressRing>
          <Stack grow gap="xxs">
            <Text variant="bodyStrong">
              {band ? t(`checkIn.readiness.${band}`) : t('checkIn.readinessUnknown')}
            </Text>
            <Text variant="label" tone="tertiary">
              {band
                ? t('checkIn.readinessBasis', { count: sessionsLast48h })
                : t('checkIn.readinessUnknownBody')}
            </Text>
          </Stack>
        </Stack>
        <Text variant="labelStrong" tone="secondary">
          {t('checkIn.title')}
        </Text>
        <Stack
          direction="row"
          gap="xs"
          accessibilityRole="radiogroup"
          accessibilityLabel={t('checkIn.title')}
        >
          {MOODS.map((option) => (
            <Stack key={option} grow>
              <ChoiceTile
                title={t(`checkIn.moods.${moodKey(option)}`)}
                icon={MOOD_ICON[option]}
                layout="compact"
                isSelected={mood === option}
                onPress={() => onMood(option)}
                testID={`mood-${option}`}
              />
            </Stack>
          ))}
        </Stack>
        {mood === null ? null : (
          <Stack direction="row" gap="sm" align="start">
            <CoachMark size="sm" />
            <Stack grow>
              <Text variant="callout" tone="secondary" accessibilityRole="alert">
                {t(`checkIn.replies.${moodKey(mood)}`)}
              </Text>
            </Stack>
          </Stack>
        )}
      </Stack>
    </Card>
  );
}
