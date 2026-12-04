import { ErrorState, Screen, ScreenHeader, Segmented, Skeleton } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { BodyExplorer } from '../components/body-explorer';
import { LibraryPanel } from '../components/library-panel';
import { useExercises } from '../hooks/use-exercises';
import { useLibraryFilterStore, type TrainView } from '../store/library-filter-store';

const VIEWS: readonly TrainView[] = ['body', 'library'];

/** Train tab: explore muscles on the 3D body, or browse every type of exercise. */
export function TrainScreen() {
  const { t } = useTranslation();
  const exercises = useExercises();
  const { view, setView } = useLibraryFilterStore();
  return (
    <Screen header={<ScreenHeader title={t('library.title')} />}>
      <Segmented
        label={t('library.view.label')}
        options={VIEWS.map((value) => ({ value, label: t(`library.view.${value}`) }))}
        value={view}
        onChange={setView}
      />
      {exercises.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={5} /> : null}
      {exercises.isError ? (
        <ErrorState
          message={t('library.loadError')}
          retryLabel={t('common.retry')}
          onRetry={() => void exercises.refetch()}
        />
      ) : null}
      {exercises.isSuccess ? (
        view === 'body' ? (
          <BodyExplorer exercises={exercises.data} />
        ) : (
          <LibraryPanel exercises={exercises.data} />
        )
      ) : null}
    </Screen>
  );
}
