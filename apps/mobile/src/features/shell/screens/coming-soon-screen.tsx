import { EmptyState, Screen, type IconName } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

type Area = 'train' | 'eat' | 'progress' | 'coach';

const ICON: Readonly<Record<Area, IconName>> = {
  train: 'train',
  eat: 'eat',
  progress: 'progress',
  coach: 'coach',
};

/** Placeholder for tabs that ship in later milestones: says what is coming, never a blank screen. */
export function ComingSoonScreen({ area }: { area: Area }) {
  const { t } = useTranslation();
  return (
    <Screen>
      <EmptyState
        icon={ICON[area]}
        title={t('common.comingSoon')}
        body={t(`placeholder.${area}`)}
      />
    </Screen>
  );
}
