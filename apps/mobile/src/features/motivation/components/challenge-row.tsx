import type { Locale } from '@fitness/core';
import { Button, Card, MiniRing, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import type { ChallengeView } from '../hooks/use-challenges';

interface ChallengeRowProps {
  view: ChallengeView;
  /** Omit to show progress only (Today card). */
  onToggleJoin?: () => void;
}

/** A challenge as an Apple Fitness style card: a ring for how far along, then name and status. */
export function ChallengeRow({ view, onToggleJoin }: ChallengeRowProps) {
  const { t, i18n } = useTranslation();
  const locale: Locale = i18n.language === 'ur' ? 'ur' : 'en';
  const { challenge, progress, joinId } = view;
  const format = (value: number) => value.toLocaleString(i18n.language);
  const name = challenge.title[locale];
  const unit = t(`motivation.challenges.units.${challenge.metric}`);
  const status = progress.isComplete
    ? t('motivation.challenges.complete')
    : progress.status === 'upcoming'
      ? t('motivation.challenges.startsSoon')
      : progress.status === 'ended'
        ? t('motivation.challenges.ended')
        : t('motivation.challenges.daysLeft', { count: progress.daysLeft });
  return (
    <Card>
      <Stack direction="row" gap="md" align="center">
        {joinId ? (
          <MiniRing
            tone="move"
            progress={progress.ratio}
            accessibilityLabel={t('motivation.challenges.a11y', {
              name,
              value: format(progress.value),
              target: format(progress.target),
              unit,
            })}
          >
            <Text variant="captionStrong">
              {progress.ratio.toLocaleString(i18n.language, { style: 'percent' })}
            </Text>
          </MiniRing>
        ) : null}
        <Stack gap="xxs" grow>
          <Text variant="label" tone={progress.isComplete ? 'success' : 'tertiary'}>
            {status}
          </Text>
          <Text variant="bodyStrong">{name}</Text>
          <Text variant="label" tone="tertiary">
            {joinId
              ? t('motivation.challenges.progress', {
                  value: format(progress.value),
                  target: format(progress.target),
                  unit,
                })
              : challenge.description[locale]}
          </Text>
        </Stack>
      </Stack>
      {onToggleJoin && progress.status !== 'ended' ? (
        <Button
          label={joinId ? t('motivation.challenges.leave') : t('motivation.challenges.join')}
          variant={joinId ? 'ghost' : 'secondary'}
          {...(joinId ? {} : { leadingIcon: 'challenge' as const })}
          onPress={onToggleJoin}
        />
      ) : null}
    </Card>
  );
}
