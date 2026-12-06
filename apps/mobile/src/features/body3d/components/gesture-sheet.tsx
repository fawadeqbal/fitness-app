import { BottomSheet, Button, ListRow, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

const GESTURES = [
  { icon: 'swipe', key: 'orbit' },
  { icon: 'pinch', key: 'pinch' },
  { icon: 'panTool', key: 'pan' },
] as const;

/** The first time the viewer opens: how to move the camera with fingers. */
export function GestureSheet({ isOpen, onDone }: { isOpen: boolean; onDone: () => void }) {
  const { t } = useTranslation();
  return (
    <BottomSheet
      isOpen={isOpen}
      title={t('body3d.viewer.gestures.title')}
      closeLabel={t('body3d.viewer.gestures.done')}
      onClose={onDone}
      testID="viewer-gestures"
    >
      <Text tone="secondary">{t('body3d.viewer.gestures.body')}</Text>
      {GESTURES.map(({ icon, key }) => (
        <ListRow
          key={key}
          icon={icon}
          iconTone="brand"
          title={t(`body3d.viewer.gestures.${key}`)}
          subtitle={t(`body3d.viewer.gestures.${key}Body`)}
        />
      ))}
      <Button label={t('body3d.viewer.gestures.done')} onPress={onDone} />
    </BottomSheet>
  );
}
