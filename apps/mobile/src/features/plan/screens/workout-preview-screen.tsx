import type { Locale } from '@fitness/i18n';
import {
  Button,
  EmptyState,
  ErrorState,
  ListGroup,
  ListRow,
  NumberBadge,
  Screen,
  SectionHeader,
  Skeleton,
  Stack,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { PreviewSummary } from '../components/preview-summary';
import { useDoseLabel } from '../hooks/use-dose-label';
import { usePlan } from '../hooks/use-plans';

/** Every move in a planned workout before starting it: what, how much, and the muscles. */
export function WorkoutPreviewScreen({ planId }: { planId: string }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const router = useRouter();
  const plan = usePlan(planId);
  const start = () => router.replace({ pathname: '/workout/[planId]', params: { planId } });
  const describe = useDoseLabel();

  return (
    <Screen
      title={t('preview.title')}
      onBack={router.back}
      backLabel={t('common.back')}
      {...(plan.data
        ? {
            footer: (
              <Button label={t('preview.start')} size="lg" leadingIcon="play" onPress={start} />
            ),
          }
        : {})}
    >
      {plan.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={5} /> : null}
      {plan.isError ? (
        <ErrorState
          message={t('today.loadError')}
          retryLabel={t('common.retry')}
          onRetry={() => void plan.refetch()}
        />
      ) : null}
      {plan.isSuccess && !plan.data ? (
        <EmptyState icon="event" title={t('errors.notFound')} body={t('preview.notFound')} />
      ) : null}
      {plan.data ? (
        <Stack gap="lg">
          <PreviewSummary
            name={plan.data.name[locale]}
            minutes={plan.data.estimatedMinutes}
            week={plan.data.programWeek}
            day={plan.data.programDay}
            items={plan.data.items}
          />
          <Stack gap="sm">
            <SectionHeader title={t('preview.movesTitle')} />
            <ListGroup>
              {plan.data.items.map((item, index) => (
                <ListRow
                  key={item.exercise.id}
                  isFlat
                  leading={<NumberBadge value={index + 1} />}
                  title={item.exercise.name[locale]}
                  subtitle={describe(item)}
                  onPress={() =>
                    router.push({
                      pathname: '/exercise/[exerciseId]',
                      params: { exerciseId: item.exercise.id },
                    })
                  }
                />
              ))}
            </ListGroup>
          </Stack>
        </Stack>
      ) : null}
    </Screen>
  );
}
