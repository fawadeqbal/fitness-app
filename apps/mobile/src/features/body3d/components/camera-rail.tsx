import { IconButton, ViewerPanel } from '@fitness/ui';
import type { RefObject } from 'react';
import { useTranslation } from 'react-i18next';

import type { PlayerController } from '@/lib/body3d/player-web-view';

import { useViewerStore } from '../store/viewer-store';

/** The camera buttons down the end edge: the same moves as the gestures, for people who tap. */
export function CameraRail({ controller }: { controller: RefObject<PlayerController | null> }) {
  const { t } = useTranslation();
  const mode = useViewerStore((state) => state.cameraMode);
  const patch = useViewerStore((state) => state.patchCameraMode);
  return (
    <ViewerPanel label={t('body3d.viewer.camera')}>
      <IconButton
        icon="recenter"
        isQuiet
        accessibilityLabel={t('body3d.viewer.recenter')}
        onPress={() => controller.current?.moveCamera('reset')}
      />
      <IconButton
        icon={mode.isLocked ? 'lock' : 'unlock'}
        isQuiet
        isSelected={mode.isLocked}
        accessibilityLabel={t('body3d.viewer.lock')}
        onPress={() => patch({ isLocked: !mode.isLocked })}
      />
      <IconButton
        icon="zoomIn"
        isQuiet
        accessibilityLabel={t('body3d.viewer.zoomIn')}
        onPress={() => controller.current?.moveCamera('zoomIn')}
      />
      <IconButton
        icon="zoomOut"
        isQuiet
        accessibilityLabel={t('body3d.viewer.zoomOut')}
        onPress={() => controller.current?.moveCamera('zoomOut')}
      />
      <IconButton
        icon="mirror"
        isQuiet
        isSelected={mode.isMirrored}
        accessibilityLabel={t('body3d.viewer.mirror')}
        onPress={() => patch({ isMirrored: !mode.isMirrored })}
      />
    </ViewerPanel>
  );
}
