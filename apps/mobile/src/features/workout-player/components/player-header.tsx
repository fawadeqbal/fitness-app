import { IconButton, SetProgress, Stack } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface PlayerHeaderProps {
  done: number;
  total: number;
  onEnd: () => void;
}

export function PlayerHeader({ done, total, onEnd }: PlayerHeaderProps) {
  const { t } = useTranslation();
  return (
    <Stack direction="row" gap="md" align="center">
      <IconButton icon="close" accessibilityLabel={t('player.end')} onPress={onEnd} />
      <SetProgress
        done={done}
        total={total}
        accessibilityLabel={t('player.progressA11y', { done, total })}
      />
    </Stack>
  );
}
