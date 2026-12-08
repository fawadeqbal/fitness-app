import { AREA_MUSCLES, quickPlanId, type QuickFocus } from '@fitness/core';
import {
  ErrorState,
  PictureCard,
  PlayTile,
  Rail,
  Skeleton,
  Stack,
  Text,
  type PlayTileTone,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { pictureFor } from '@/lib/exercise-picture';

import { useQuickPlans } from '../hooks/use-quick-plans';

const FULL_BODY_LIT = ['quads', 'chest', 'abs', 'shoulders'] as const;

/** Each body area keeps one colour across the app's workout tiles. */
const AREA_TONE: Readonly<Record<QuickFocus, PlayTileTone>> = {
  full: 'brand',
  chest: 'move',
  back: 'brand',
  shoulders: 'xp',
  arms: 'drink',
  legs: 'eat',
  core: 'drink',
};

const litFor = (focus: QuickFocus) => (focus === 'full' ? FULL_BODY_LIT : AREA_MUSCLES[focus]);

export interface QuickStartRailProps {
  title: string;
  hint?: string;
  /** Shown first with a "Fresh" tag, e.g. the area worked least this week. */
  suggested?: QuickFocus;
}

/**
 * A swipeable row of quick workouts as picture cards (the first move's picture); a tap starts the
 * player straight away. A workout without a picture keeps the body tile.
 */
export function QuickStartRail({ title, hint, suggested }: QuickStartRailProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const quick = useQuickPlans();
  const ordered = suggested
    ? [
        ...quick.workouts.filter((w) => w.focus === suggested),
        ...quick.workouts.filter((w) => w.focus !== suggested),
      ]
    : quick.workouts;
  if (!quick.isPending && !quick.isError && ordered.length === 0) return null;
  return (
    <Stack gap="sm">
      <Stack gap="xxs">
        <Text variant="title" accessibilityRole="header">
          {title}
        </Text>
        {hint ? (
          <Text variant="label" tone="tertiary">
            {hint}
          </Text>
        ) : null}
      </Stack>
      {quick.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={2} /> : null}
      {quick.isError ? (
        <ErrorState
          message={t('today.loadError')}
          retryLabel={t('common.retry')}
          onRetry={quick.refetch}
        />
      ) : null}
      {!quick.isPending && !quick.isError ? (
        <Rail accessibilityLabel={t('play.quick.a11y')}>
          {ordered.map(({ focus, plan }) => {
            const title = t(`play.quick.names.${focus}`);
            const meta = t('play.quick.meta', {
              count: plan.items.length,
              minutes: plan.estimatedMinutes,
            });
            const badge = focus === suggested ? t('play.quick.fresh') : undefined;
            const start = () =>
              router.push({
                pathname: '/workout/[planId]',
                params: { planId: quickPlanId(focus) },
              });
            const [first] = plan.items;
            const picture = first ? pictureFor(first.exercise) : undefined;
            return picture ? (
              <PictureCard
                key={focus}
                testID={`quick-${focus}`}
                picture={picture}
                title={title}
                meta={meta}
                {...(badge ? { badge } : {})}
                onPress={start}
              />
            ) : (
              <PlayTile
                key={focus}
                testID={`quick-${focus}`}
                title={title}
                meta={meta}
                muscles={litFor(focus)}
                tone={AREA_TONE[focus]}
                {...(badge ? { badge } : {})}
                onPress={start}
              />
            );
          })}
        </Rail>
      ) : null}
    </Stack>
  );
}
