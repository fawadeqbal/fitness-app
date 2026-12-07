import { type CategoryShare, type HealthCategory } from '@fitness/core';
import { Icon, IconBadge, Pill, Stack, Text, type IconName } from '@fitness/ui';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { CATEGORY_TONE } from '../history/metric-style';

const CATEGORY_ICON: Readonly<Record<HealthCategory, IconName>> = {
  activity: 'walk',
  sleep: 'night',
  heart: 'heart',
  body: 'scale',
  nutrition: 'eat',
};

/** One category as one sentence for screen readers: what is read and what it is for. */
export function CategoryRow({ category, end }: { category: HealthCategory; end?: ReactNode }) {
  const { t } = useTranslation();
  const name = t(`health.connect.categories.${category}.name`);
  const reads = t(`health.connect.categories.${category}.reads`);
  const use = t('health.connect.forUse', { use: t(`health.connect.categories.${category}.use`) });
  return (
    <Stack
      direction="row"
      gap="md"
      align="center"
      accessible
      accessibilityLabel={end ? undefined : `${name}: ${reads}. ${use}`}
    >
      <IconBadge icon={CATEGORY_ICON[category]} tone={CATEGORY_TONE[category]} size="sm" />
      <Stack grow gap="xxs">
        <Text variant="bodyStrong">{name}</Text>
        {end ? null : (
          <>
            <Text variant="label" tone="secondary">
              {reads}
            </Text>
            <Text variant="caption" tone="tertiary">
              {use}
            </Text>
          </>
        )}
      </Stack>
      {end}
    </Stack>
  );
}

/** One category with how much of it is shared, in words on a pill (never colour alone). */
export function ShareRow({ share }: { share: CategoryShare }) {
  const { t } = useTranslation();
  const { shared, total } = share;
  const status =
    shared === 0
      ? t('health.connect.shareNone')
      : shared === total && total === 1
        ? t('health.connect.shareAll')
        : t('health.connect.shareSome', { shared, total });
  return (
    <CategoryRow
      category={share.category}
      end={<Pill tone={shared === 0 ? 'neutral' : 'success'}>{status}</Pill>}
    />
  );
}

/** Read only, stays on the phone: the promise under every Health Connect list. */
export function PromiseNote() {
  const { t } = useTranslation();
  return (
    <Stack direction="row" gap="xs" align="start">
      <Icon name="lock" tone="secondary" size="sm" />
      <Stack grow>
        <Text variant="label" tone="secondary">
          {t('health.connect.promise')}
        </Text>
      </Stack>
    </Stack>
  );
}
