import { avatarStage, type AvatarStage, type LevelProgress } from '@fitness/core';
import {
  Card,
  IconBadge,
  ProgressBar,
  ProgressRing,
  Stack,
  Text,
  type IconName,
} from '@fitness/ui';
import { useTranslation } from 'react-i18next';

const STAGE_ICON: Readonly<Record<AvatarStage, IconName>> = {
  starter: 'walk',
  mover: 'move',
  athlete: 'train',
  legend: 'trophy',
};
const RING_DIAMETER = 128;
const RING_STROKE = 8;

/** Level, the avatar that evolves with it, and XP to the next level. */
export function LevelCard({ name, level }: { name: string; level: LevelProgress }) {
  const { t } = useTranslation();
  const { stage, next } = avatarStage(level.level);
  const progress = level.xpIntoLevel / level.xpForNextLevel;
  const stageName = t(`you.stages.${stage}`);
  return (
    <Card>
      <Stack gap="sm" align="center">
        <ProgressRing
          rings={[{ progress, tone: 'xp' }]}
          diameter={RING_DIAMETER}
          strokeWidth={RING_STROKE}
          accessibilityLabel={t('today.level', { level: level.level })}
        >
          <IconBadge icon={STAGE_ICON[stage]} tone="brand" size="xl" isFilled />
        </ProgressRing>
        <Text variant="title" align="center" accessibilityRole="header">
          {t('you.levelTitle', { name, level: level.level })}
        </Text>
        <Text variant="label" tone="tertiary" align="center">
          {next
            ? t('you.evolves', {
                stage: stageName,
                level: next.fromLevel,
                next: t(`you.stages.${next.stage}`),
              })
            : stageName}
        </Text>
        <Stack gap="xs" align="stretch">
          <ProgressBar
            tone="xp"
            thickness="lg"
            progress={progress}
            accessibilityLabel={t('you.xpA11y', {
              into: level.xpIntoLevel,
              next: level.xpForNextLevel,
            })}
          />
          <Text variant="label" tone="tertiary" align="center">
            {t('you.xp', { into: level.xpIntoLevel, next: level.xpForNextLevel })}
          </Text>
        </Stack>
      </Stack>
    </Card>
  );
}
