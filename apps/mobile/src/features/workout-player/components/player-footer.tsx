import { REST_EXTEND_SEC, type PlayerState } from '@fitness/core';
import { Button, Stack, Toast } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import type { UndoToastState } from '../hooks/use-undo-toast';

interface PlayerFooterProps {
  status: PlayerState['status'];
  isLastSet: boolean;
  toast: UndoToastState | null;
  onStart: () => void;
  onLogSet: () => void;
  onExtendRest: (sec: number) => void;
  onSkipRest: () => void;
}

/**
 * The thumb-zone actions: Start, Log set, or +15 s and Skip rest, with the undo toast above
 * them. They live in the footer so the toast and a tall rest panel can never cover them.
 */
export function PlayerFooter({
  status,
  isLastSet,
  toast,
  onStart,
  onLogSet,
  onExtendRest,
  onSkipRest,
}: PlayerFooterProps) {
  const { t } = useTranslation();
  const undo = toast ? (
    <Toast
      message={toast.message}
      icon="check"
      action={{ label: t('common.undo'), onPress: toast.onUndo }}
    />
  ) : null;
  if (status === 'ready') {
    return (
      <Button
        label={t('player.start')}
        leadingIcon="play"
        variant="move"
        size="hero"
        onPress={onStart}
      />
    );
  }
  if (status === 'resting') {
    return (
      <>
        {undo}
        <Stack direction="row" gap="md">
          <Stack grow>
            <Button
              label={t('player.addRest', { seconds: REST_EXTEND_SEC })}
              variant="secondary"
              size="player"
              onPress={() => onExtendRest(REST_EXTEND_SEC)}
            />
          </Stack>
          <Stack grow>
            <Button
              label={t('player.skipRest')}
              variant="secondary"
              size="player"
              onPress={onSkipRest}
            />
          </Stack>
        </Stack>
      </>
    );
  }
  if (status !== 'working') return undo;
  return (
    <>
      {undo}
      <Button
        label={isLastSet ? t('player.logLastSet') : t('player.logSet')}
        leadingIcon="check"
        variant="move"
        size="hero"
        onPress={onLogSet}
      />
    </>
  );
}
