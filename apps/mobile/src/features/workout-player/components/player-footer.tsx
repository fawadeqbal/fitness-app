import type { PlayerState } from '@fitness/core';
import { Button, Toast } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import type { UndoToastState } from '../hooks/use-undo-toast';

interface PlayerFooterProps {
  status: PlayerState['status'];
  isLastSet: boolean;
  toast: UndoToastState | null;
  onStart: () => void;
  onLogSet: () => void;
}

/** The thumb-zone action: Start, then Log set, with the undo toast above it. */
export function PlayerFooter({ status, isLastSet, toast, onStart, onLogSet }: PlayerFooterProps) {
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
        size="player"
        onPress={onStart}
      />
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
        size="player"
        onPress={onLogSet}
      />
    </>
  );
}
