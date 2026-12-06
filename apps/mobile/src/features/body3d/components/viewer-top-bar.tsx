import { IconButton, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useViewerStore } from '../store/viewer-store';

interface ViewerTopBarProps {
  title: string;
  /** The view in words, e.g. "Side view". */
  subtitle: string;
  onClose: () => void;
}

/** Close, the move's name and the current view, and the buttons for the controls and tools. */
export function ViewerTopBar({ title, subtitle, onClose }: ViewerTopBarProps) {
  const { t } = useTranslation();
  const setChromeShown = useViewerStore((state) => state.setChromeShown);
  const setToolsOpen = useViewerStore((state) => state.setToolsOpen);
  return (
    <Stack direction="row" gap="sm" align="center">
      <IconButton
        icon="fullscreenExit"
        accessibilityLabel={t('body3d.viewer.close')}
        onPress={onClose}
      />
      <Stack grow gap="xxs">
        <Text variant="title" accessibilityRole="header" numberOfLines={1}>
          {title}
        </Text>
        <Text variant="caption" tone="secondary" numberOfLines={1}>
          {subtitle}
        </Text>
      </Stack>
      <IconButton
        icon="visibility"
        accessibilityLabel={t('body3d.viewer.hideControls')}
        onPress={() => setChromeShown(false)}
      />
      <IconButton
        icon="layers"
        accessibilityLabel={t('body3d.viewer.tools')}
        onPress={() => setToolsOpen(true)}
        testID="viewer-tools"
      />
    </Stack>
  );
}
