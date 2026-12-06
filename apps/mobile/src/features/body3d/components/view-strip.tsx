import type { BodyView } from '@fitness/body3d';
import { Chip, Stack } from '@fitness/ui';
import { ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useViewerStore } from '../store/viewer-store';

/** Every camera the viewer offers, in the order people reach for them. */
export const VIEWER_VIEWS = [
  'auto',
  'three',
  'front',
  'side',
  'back',
  'top',
  'knee',
  'hip',
  'hand',
] as const satisfies readonly BodyView[];

/** One row of camera presets: whole-body angles first, then close-ups on the joints. */
export function ViewStrip() {
  const { t } = useTranslation();
  const view = useViewerStore((state) => state.view);
  const setView = useViewerStore((state) => state.setView);
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityLabel={t('body3d.viewer.viewsLabel')}
    >
      <Stack direction="row" gap="sm">
        {VIEWER_VIEWS.map((value) => (
          <Chip
            key={value}
            label={t(`body3d.viewer.views.${value}`)}
            isSelected={view === value}
            onPress={() => setView(value)}
            testID={`viewer-view-${value}`}
          />
        ))}
      </Stack>
    </ScrollView>
  );
}
