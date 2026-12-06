import type { BodyStyle } from '@fitness/body3d';
import { BottomSheet, Segmented, SwitchRow } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useViewerStore } from '../store/viewer-store';

const STYLES: readonly BodyStyle[] = ['muscles', 'skeleton', 'xray'];

interface ToolsSheetProps {
  /** The move defines joint angles (the guided exercises do). */
  hasAngles: boolean;
  isReduceMotion: boolean;
}

/** Layers and tools: how the body is drawn, joint angles, the kit, the floor and a slow orbit. */
export function ToolsSheet({ hasAngles, isReduceMotion }: ToolsSheetProps) {
  const { t } = useTranslation();
  const isOpen = useViewerStore((state) => state.isToolsOpen);
  const setOpen = useViewerStore((state) => state.setToolsOpen);
  const look = useViewerStore((state) => state.look);
  const patchLook = useViewerStore((state) => state.patchLook);
  const isOrbiting = useViewerStore((state) => state.cameraMode.isOrbiting);
  const patchCameraMode = useViewerStore((state) => state.patchCameraMode);
  return (
    <BottomSheet
      isOpen={isOpen}
      title={t('body3d.viewer.look.title')}
      closeLabel={t('common.close')}
      onClose={() => setOpen(false)}
      testID="viewer-tools-sheet"
    >
      <Segmented
        label={t('body3d.viewer.look.style')}
        options={STYLES.map((value) => ({ value, label: t(`body3d.viewer.look.${value}`) }))}
        value={look.style}
        onChange={(style) => patchLook({ style })}
      />
      <SwitchRow
        label={t('body3d.viewer.look.angles')}
        description={t(
          hasAngles ? 'body3d.viewer.look.anglesBody' : 'body3d.viewer.look.anglesNone',
        )}
        icon="angle"
        value={hasAngles && look.isAnglesShown}
        isDisabled={!hasAngles}
        onChange={(isAnglesShown) => patchLook({ isAnglesShown })}
      />
      <SwitchRow
        label={t('body3d.viewer.look.kit')}
        description={t('body3d.viewer.look.kitBody')}
        icon="gym"
        value={look.isKitShown}
        onChange={(isKitShown) => patchLook({ isKitShown })}
      />
      <SwitchRow
        label={t('body3d.viewer.look.floor')}
        icon="view3d"
        value={look.isFloorShown}
        onChange={(isFloorShown) => patchLook({ isFloorShown })}
      />
      <SwitchRow
        label={t('body3d.viewer.look.orbit')}
        description={t(
          isReduceMotion ? 'body3d.viewer.look.orbitReduced' : 'body3d.viewer.look.orbitBody',
        )}
        icon="orbit"
        value={isOrbiting && !isReduceMotion}
        isDisabled={isReduceMotion}
        onChange={(value) => patchCameraMode({ isOrbiting: value })}
      />
    </BottomSheet>
  );
}
