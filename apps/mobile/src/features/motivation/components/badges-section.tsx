import { badgeStatuses, type BadgeId, type BadgeStats } from '@fitness/core';
import { BadgeTile, SectionHeader, Stack, type IconName } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useChallenges } from '../hooks/use-challenges';

const BADGE_ICON: Readonly<Record<BadgeId, IconName>> = {
  'first-workout': 'train',
  'ten-workouts': 'medal',
  'week-streak': 'streak',
  'month-streak': 'calendar',
  'first-pr': 'trophy',
  'early-bird': 'earlyBird',
  'food-logger': 'eat',
  hydrated: 'drink',
  'weigh-in': 'scale',
  challenger: 'challenge',
};

/** Badges earned and in progress. Display only: the server grants badges and their XP. */
export function BadgesSection({ stats }: { stats: BadgeStats }) {
  const { t, i18n } = useTranslation();
  const { views } = useChallenges();
  const challengesCompleted = views.filter(
    (view) => view.joinId !== null && view.progress.isComplete,
  ).length;
  const statuses = badgeStatuses({ ...stats, challengesCompleted });
  const format = (value: number) => value.toLocaleString(i18n.language);
  return (
    <Stack gap="sm">
      <SectionHeader
        title={t('motivation.badges.title')}
        meta={t('motivation.badges.count', {
          earned: format(statuses.filter((status) => status.isEarned).length),
          total: format(statuses.length),
        })}
      />
      <Stack direction="row" wrap gap="sm" justify="center">
        {statuses.map((status) => (
          <BadgeTile
            key={status.id}
            icon={BADGE_ICON[status.id]}
            name={t(`motivation.badges.names.${status.id}`)}
            isEarned={status.isEarned}
            lockedLabel={t('motivation.badges.locked')}
            detail={
              status.isEarned
                ? t('motivation.badges.earned')
                : t('motivation.badges.progress', {
                    current: format(status.current),
                    goal: format(status.goal),
                  })
            }
          />
        ))}
      </Stack>
    </Stack>
  );
}
