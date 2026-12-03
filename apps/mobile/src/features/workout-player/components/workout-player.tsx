import { currentItem, isLastSet, loggedCount, totalSets, type WorkoutPlan } from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { Button, DarkScope, Dialog, Screen, Toast } from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useKeepScreenAwake } from '@/lib/keep-awake';

import { PlayerHeader } from './player-header';
import { ReadyPanel } from './ready-panel';
import { RestPanel } from './rest-panel';
import { SetPanel } from './set-panel';
import { useUndoToast } from '../hooks/use-undo-toast';
import { useWorkoutPlayer } from '../hooks/use-workout-player';

export interface WorkoutPlayerProps {
  plan: WorkoutPlan;
  onExit: () => void;
  onFinished: (sessionId: string) => void;
}

/** Guided workout: ready -> set -> rest -> ... -> finish. Works fully offline. */
export function WorkoutPlayer({ plan, onExit, onFinished }: WorkoutPlayerProps) {
  useKeepScreenAwake();
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const { toast, show, clear } = useUndoToast();
  const [isConfirmingEnd, setConfirmingEnd] = useState(false);
  const player = useWorkoutPlayer(plan, {
    onSetLogged: (_set, undo) =>
      show({
        message: t('player.setLogged'),
        onUndo: () => {
          undo();
          clear();
        },
      }),
    onFinished,
  });
  const { state } = player;
  const item = currentItem(plan, state);
  const done = loggedCount(state);
  const total = totalSets(plan);

  const requestEnd = () => (state.status === 'ready' ? onExit() : setConfirmingEnd(true));

  const footer =
    state.status === 'ready' ? (
      <Button
        label={t('player.start')}
        leadingIcon="play"
        variant="move"
        size="player"
        onPress={player.start}
      />
    ) : state.status === 'working' ? (
      <>
        {toast ? (
          <Toast
            message={toast.message}
            icon="check"
            action={{ label: t('common.undo'), onPress: toast.onUndo }}
          />
        ) : null}
        <Button
          label={isLastSet(plan, state) ? t('player.logLastSet') : t('player.logSet')}
          leadingIcon="check"
          variant="move"
          size="player"
          onPress={player.logSet}
        />
      </>
    ) : toast ? (
      <Toast
        message={toast.message}
        icon="check"
        action={{ label: t('common.undo'), onPress: toast.onUndo }}
      />
    ) : null;

  const nextItem = state.status === 'resting' ? plan.items[state.cursor.exerciseIndex] : undefined;

  return (
    <DarkScope>
      <Screen isScrollable={false} footer={footer}>
        <PlayerHeader done={done} total={total} onEnd={requestEnd} />
        {state.status === 'ready' ? (
          <ReadyPanel
            planName={plan.name[locale]}
            minutes={plan.estimatedMinutes}
            setCount={total}
          />
        ) : null}
        {state.status === 'working' && item ? (
          <SetPanel
            item={item}
            setNumber={state.cursor.setNumber}
            draft={state.draft}
            onAdjustValue={player.adjustValue}
            onAdjustWeight={player.adjustWeight}
          />
        ) : null}
        {state.status === 'resting' && item && nextItem ? (
          <RestPanel
            secondsLeft={player.restLeftSec}
            restSec={item.restSec}
            nextName={nextItem.exercise.name[locale]}
            onExtend={player.extendRest}
            onSkip={player.skipRest}
          />
        ) : null}
        <Dialog
          isOpen={isConfirmingEnd}
          title={t('player.endTitle')}
          body={done > 0 ? t('player.endBodyWithSets', { count: done }) : t('player.endBodyNoSets')}
          cancel={{ label: t('player.keepGoing'), onPress: () => setConfirmingEnd(false) }}
          confirm={{
            label: t('player.saveAndEnd'),
            onPress: () => {
              setConfirmingEnd(false);
              if (done > 0) player.end();
              else onExit();
            },
          }}
        />
      </Screen>
    </DarkScope>
  );
}
