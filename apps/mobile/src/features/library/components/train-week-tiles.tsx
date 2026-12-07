import { MetricGrid, MetricTile, Section, type TrendDeltaValue } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useTrainWeek } from '../hooks/use-train-week';

/** "This week" on Train, Apple Fitness style: workouts against the plan, and weight moved. */
export function TrainWeekTiles({ onOpen }: { onOpen: () => void }) {
  const { t, i18n } = useTranslation();
  const { isReady, planned, week } = useTrainWeek();
  if (!isReady) return null;
  const format = (value: number) => value.toLocaleString(i18n.language);
  const done = week.thisWeek.workouts;
  const left = Math.max(0, planned - done);
  const volume = week.thisWeek.volumeKg;
  const lastVolume = week.lastWeek.volumeKg;
  const delta: TrendDeltaValue | undefined =
    lastVolume === 0
      ? undefined
      : volume > lastVolume
        ? { direction: 'up', label: t('play.week.up'), isGood: true }
        : {
            direction: volume < lastVolume ? 'down' : 'flat',
            label: t('play.week.last', {
              value: t('play.week.volumeValue', { value: format(lastVolume) }),
            }),
          };
  return (
    <Section title={t('layout.train.thisWeek')}>
      <MetricGrid>
        <MetricTile
          icon="train"
          tone="brand"
          label={t('play.week.workouts')}
          value={format(done)}
          stamp={t('layout.train.workoutsOf', { done: format(done), planned: format(planned) })}
          progress={planned > 0 ? done / planned : 0}
          caption={left === 0 ? t('layout.train.allDone') : t('layout.train.toGo', { count: left })}
          onPress={onOpen}
          testID="train-week-workouts"
        />
        <MetricTile
          icon="squat"
          tone="move"
          label={t('play.week.volume')}
          value={format(volume)}
          unit={t('units.kg')}
          {...(delta ? { delta } : {})}
          onPress={onOpen}
          testID="train-week-volume"
        />
      </MetricGrid>
    </Section>
  );
}
