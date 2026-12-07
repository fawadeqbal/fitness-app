import { type CategoryShare, type HealthCategory } from '@fitness/core';
import { Icon, IconBadge, ListRow, Pill, Stack, Text, type IconName } from '@fitness/ui';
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

function useShareStatus({ shared, total }: CategoryShare): string {
  const { t } = useTranslation();
  return shared === 0
    ? t('health.connect.shareNone')
    : shared === total && total === 1
      ? t('health.connect.shareAll')
      : t('health.connect.shareSome', { shared, total });
}

/** One category with how much of it is shared, in words on a pill (never colour alone). */
export function ShareRow({ share }: { share: CategoryShare }) {
  const status = useShareStatus(share);
  const { shared } = share;
  return (
    <CategoryRow
      category={share.category}
      end={<Pill tone={shared === 0 ? 'neutral' : 'success'}>{status}</Pill>}
    />
  );
}

/** The same, as one row of an iOS grouped list: icon square, name, and the share in words. */
export function ShareListRow({ share }: { share: CategoryShare }) {
  const { t } = useTranslation();
  return (
    <ListRow
      isFlat
      icon={CATEGORY_ICON[share.category]}
      iconBadge={CATEGORY_TONE[share.category]}
      isIconFilled
      title={t(`health.connect.categories.${share.category}.name`)}
      value={useShareStatus(share)}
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
