import type { AdminAnalytics } from '@fitness/api';
import type { Locale } from '@fitness/i18n';
import { useTranslation } from 'react-i18next';

import { formatNumber, formatPercent } from '@/lib/format';
import { BarChart, Panel } from '@/ui';

import { ratio } from './ratio';

const FEATURES = ['workouts', 'check_ins', 'meals', 'water', 'coach', 'weight'] as const;

interface FeatureUsePanelProps {
  features: AdminAnalytics['features_7d'];
  activeUsers: number;
}

/** How many active people touched each feature this week. */
export function FeatureUsePanel({ features, activeUsers }: FeatureUsePanelProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  return (
    <Panel title={t('analytics.featuresTitle')}>
      <BarChart
        summary={t('analytics.featuresSummary', { active: formatNumber(activeUsers, locale) })}
        data={FEATURES.map((feature) => ({
          key: feature,
          label: t(`analytics.feature.${feature}`),
          value: features[feature],
        }))}
        valueLabel={(value) =>
          `${formatNumber(value, locale)} · ${formatPercent(ratio(value, activeUsers), locale)}`
        }
      />
    </Panel>
  );
}
