import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { asMessageKey } from '@/lib/i18n';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  Muted,
  PageHeader,
  Panel,
  SelectField,
  Stack,
} from '@/ui';

import { Audience } from '../components/audience';
import { DailyTraffic } from '../components/daily-traffic';
import { HowFound } from '../components/how-found';
import styles from '../components/traffic.module.css';
import { TrafficFunnel } from '../components/traffic-funnel';
import { TrafficTotals } from '../components/traffic-totals';
import { WhereFrom } from '../components/where-from';
import {
  DEFAULT_TRAFFIC_RANGE,
  TRAFFIC_RANGES,
  useTraffic,
  type TrafficRange,
} from '../hooks/use-traffic';

const toRange = (value: string): TrafficRange =>
  TRAFFIC_RANGES.find((days) => String(days) === value) ?? DEFAULT_TRAFFIC_RANGE;

/** Marketing-site visitors, where they come from, and how many download and sign up. */
export function TrafficScreen() {
  const { t } = useTranslation();
  const [days, setDays] = useState<TrafficRange>(DEFAULT_TRAFFIC_RANGE);
  const traffic = useTraffic(days);
  const data = traffic.data;
  const isEmpty =
    data !== undefined &&
    data.totals.views === 0 &&
    data.totals.downloads === 0 &&
    data.totals.signups === 0;

  return (
    <Stack>
      <PageHeader
        title={t('traffic.title')}
        description={t('traffic.description')}
        actions={
          <div className={styles.range}>
            <SelectField
              label={t('traffic.range')}
              value={String(days)}
              onChange={(event) => setDays(toRange(event.target.value))}
              options={TRAFFIC_RANGES.map((value) => ({
                value: String(value),
                label: t('traffic.rangeOption', { count: value }),
              }))}
            />
          </div>
        }
      />
      {traffic.isPending ? (
        <Panel>
          <LoadingState />
        </Panel>
      ) : null}
      {traffic.isError ? (
        <Panel>
          <ErrorState
            message={t(asMessageKey(traffic.error.messageKey))}
            onRetry={() => void traffic.refetch()}
          />
        </Panel>
      ) : null}
      {isEmpty ? (
        <Panel>
          <EmptyState icon="trendingUp" title={t('traffic.empty')} note={t('traffic.emptyHint')} />
        </Panel>
      ) : null}
      {data && !isEmpty ? (
        <>
          <TrafficTotals totals={data.totals} />
          <div className={styles.grid}>
            <TrafficFunnel totals={data.totals} />
            <DailyTraffic daily={data.daily} />
            <WhereFrom traffic={data} />
            <HowFound traffic={data} />
            <Audience traffic={data} />
          </div>
        </>
      ) : null}
      <Muted>{t('traffic.privacy')}</Muted>
    </Stack>
  );
}
