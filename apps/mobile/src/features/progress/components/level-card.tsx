import type { LevelProgress } from '@fitness/core';
import { Card, IconBadge, Pill, ProgressBar, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface LevelCardProps {
  level: LevelProgress;
  streak: number;
  workouts: number;
}

/** Where you stand: level with a bar to the next one, streak and workouts as pills. */
export function LevelCard({ level, streak, workouts }: LevelCardProps) {
  const { t, i18n } = useTranslation();
  const format = (value: number) => value.toLocaleString(i18n.language);
  const xpLeft = level.xpForNextLevel - level.xpIntoLevel;
  const next = level.level + 1;
  return (
    <Card>
      <Stack direction="row" gap="md" align="center">
        <IconBadge icon="star" tone="xpSolid" size="lg" isFilled />
        <Stack grow gap="xs">
          <Text variant="headline" accessibilityRole="header">
            {t('play.level.title', { level: format(level.level) })}
          </Text>
          <ProgressBar
            progress={level.xpForNextLevel > 0 ? level.xpIntoLevel / level.xpForNextLevel : 0}
            tone="xp"
            thickness="md"
            accessibilityLabel={t('play.level.xp', { xp: format(xpLeft), next: format(next) })}
          />
          <Text variant="label" tone="tertiary">
            {t('play.level.xp', { xp: format(xpLeft), next: format(next) })}
          </Text>
        </Stack>
      </Stack>
      {/* No "0-week streak" or "0 workouts" for someone just starting: pills appear once earned. */}
      {streak > 0 || workouts > 0 ? (
        <Stack direction="row" gap="sm" wrap>
          {streak > 0 ? (
            <Pill tone="move" icon="streak">
              {t('play.level.streak', { count: streak })}
            </Pill>
          ) : null}
          {workouts > 0 ? (
            <Pill tone="brand" icon="train">
              {t('play.level.workouts', { count: workouts })}
            </Pill>
          ) : null}
        </Stack>
      ) : null}
    </Card>
  );
}
