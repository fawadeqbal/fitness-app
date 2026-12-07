import { avatarStage, type LevelProgress } from '@fitness/core';
import { Avatar, Card, Pill, ProgressBar, ProgressRing, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

const RING_DIAMETER = 72;
const RING_STROKE = 6;

interface ProfileCardProps {
  name: string;
  level: LevelProgress;
  /** Shows the Pro pill beside the level. */
  isPro: boolean;
}

/** Who you are at a glance: avatar in an XP ring, name, level and stage, and XP to the next level. */
export function ProfileCard({ name, level, isPro }: ProfileCardProps) {
  const { t } = useTranslation();
  const { stage } = avatarStage(level.level);
  const progress = level.xpIntoLevel / level.xpForNextLevel;
  const xpA11y = t('you.xpA11y', { into: level.xpIntoLevel, next: level.xpForNextLevel });
  return (
    <Card testID="profile-card">
      <Stack gap="md">
        <Stack direction="row" gap="md" align="center">
          <ProgressRing
            rings={[{ progress, tone: 'brand' }]}
            diameter={RING_DIAMETER}
            strokeWidth={RING_STROKE}
            accessibilityLabel={t('today.level', { level: level.level })}
          >
            <Avatar name={name} size="lg" />
          </ProgressRing>
          <Stack grow gap="xxs">
            <Text variant="title" accessibilityRole="header" numberOfLines={2}>
              {name}
            </Text>
            <Stack direction="row" gap="xs" align="center" wrap>
              <Text variant="label" tone="secondary">
                {t('you.levelStage', { level: level.level, stage: t(`you.stages.${stage}`) })}
              </Text>
              {isPro ? (
                <Pill tone="xp" icon="premium">
                  {t('you.proBadge')}
                </Pill>
              ) : null}
            </Stack>
          </Stack>
        </Stack>
        <Stack gap="xs">
          <ProgressBar tone="brand" progress={progress} accessibilityLabel={xpA11y} />
          <Stack direction="row" justify="between">
            <Text variant="captionStrong" tone="secondary">
              {t('you.xp', { into: level.xpIntoLevel, next: level.xpForNextLevel })}
            </Text>
            <Text variant="caption" tone="tertiary">
              {t('you.xpToNext', {
                count: level.xpForNextLevel - level.xpIntoLevel,
                level: level.level + 1,
              })}
            </Text>
          </Stack>
        </Stack>
      </Stack>
    </Card>
  );
}
