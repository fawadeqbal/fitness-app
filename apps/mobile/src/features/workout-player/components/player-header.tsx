import { IconButton, SetProgress, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useSyncStatus } from '../hooks/use-sync';
import { SyncBadge } from './sync-badge';

interface PlayerHeaderProps {
  planName: string;
  /** "Exercise 2 of 5" once the workout has started. */
  exerciseLine: string | null;
  done: number;
  total: number;
  onEnd: () => void;
  /** Once started: every set of this exercise, and leaving the player with the workout kept. */
  onShowSets?: (() => void) | undefined;
  /** "This hurts": stop, swap to a pain-free move, or skip. Always one tap away once started. */
  onHurts?: (() => void) | undefined;
  onHide?: (() => void) | undefined;
}

/** End button, the plan and where you are in it, and every set as progress. Offline shows. */
export function PlayerHeader({
  planName,
  exerciseLine,
  done,
  total,
  onEnd,
  onShowSets,
  onHurts,
  onHide,
}: PlayerHeaderProps) {
  const { t } = useTranslation();
  const isOffline = useSyncStatus().kind === 'offline';
  return (
    <Stack gap="sm">
      <Stack direction="row" gap="md" align="center">
        <IconButton icon="close" accessibilityLabel={t('player.end')} onPress={onEnd} />
        <Stack grow gap="xxs">
          <Text variant="labelStrong" numberOfLines={1}>
            {planName}
          </Text>
          {exerciseLine ? (
            <Text variant="label" tone="tertiary">
              {exerciseLine}
            </Text>
          ) : null}
        </Stack>
        {isOffline ? <SyncBadge /> : null}
        {onHurts ? (
          <IconButton
            icon="healing"
            accessibilityLabel={t('safety.hurts.open')}
            onPress={onHurts}
          />
        ) : null}
        {onShowSets ? (
          <IconButton
            icon="menu"
            accessibilityLabel={t('muscleMap.player.setsOpen')}
            onPress={onShowSets}
          />
        ) : null}
        {onHide ? (
          <IconButton
            icon="back"
            accessibilityLabel={t('muscleMap.player.hide')}
            onPress={onHide}
          />
        ) : null}
      </Stack>
      <SetProgress
        done={done}
        total={total}
        accessibilityLabel={t('player.progressA11y', { done, total })}
      />
    </Stack>
  );
}
