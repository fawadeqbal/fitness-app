import {
  currentExerciseLogged,
  currentItem,
  finishedItem,
  hasNextExercise,
  isLastSet,
  loggedCount,
  totalSets,
  type Exercise,
  type MuscleId,
  type WorkoutPlan,
} from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { DarkScope, Dialog, Screen } from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useKeepScreenAwake } from '@/lib/keep-awake';

import { OverloadCard } from './overload-card';
import { PainSheet } from './pain-sheet';
import { PlayerFooter } from './player-footer';
import { PlayerHeader } from './player-header';
import { ReadyPanel } from './ready-panel';
import { RestPanel } from './rest-panel';
import { SetPanel } from './set-panel';
import { SetsSheet } from './sets-sheet';
import { SwapSheet } from './swap-sheet';
import { useOverloadSuggestion } from '../hooks/use-overload-suggestion';
import { useUndoToast } from '../hooks/use-undo-toast';
import { useWorkoutPlayer } from '../hooks/use-workout-player';

export interface WorkoutPlayerProps {
  plan: WorkoutPlan;
  onExit: () => void;
  /** Leaves the player with the workout still running (the mini player brings you back). */
  onHide: () => void;
  onFinished: (sessionId: string) => void;
}

type Sheet = 'sets' | 'swap' | 'pain' | null;

/** Guided workout: ready -> set -> rest -> ... -> finish. Works fully offline. */
export function WorkoutPlayer({ plan: savedPlan, onExit, onHide, onFinished }: WorkoutPlayerProps) {
  useKeepScreenAwake();
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const { toast, show, clear } = useUndoToast();
  const [isConfirmingEnd, setConfirmingEnd] = useState(false);
  const [sheet, setSheet] = useState<Sheet>(null);
  const player = useWorkoutPlayer(savedPlan, {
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
  const { state, plan } = player;
  const item = currentItem(plan, state);
  const done = loggedCount(state);
  const total = totalSets(plan);
  const isWorking = state.status === 'working';
  const overload = useOverloadSuggestion(
    item,
    isWorking ? state.sessionId : null,
    isWorking && currentExerciseLogged(state).length === 0,
  );

  const requestEnd = () => (state.status === 'ready' ? onExit() : setConfirmingEnd(true));
  const pickSwap = (exercise: Exercise) => {
    const before = item?.exercise;
    player.swap(exercise);
    setSheet(null);
    show({
      message: t('muscleMap.player.swapped', { name: exercise.name[locale] }),
      onUndo: () => {
        if (before) player.swap(before);
        clear();
      },
    });
  };

  const skipExercise = () => {
    const name = item?.exercise.name[locale] ?? '';
    setSheet(null);
    const undo = player.skip();
    if (!undo) return;
    show({
      message: t('safety.hurts.skipped', { name }),
      onUndo: () => {
        undo();
        clear();
      },
    });
  };

  const footer = (
    <PlayerFooter
      status={state.status}
      isLastSet={isLastSet(plan, state)}
      toast={toast}
      onStart={player.start}
      onLogSet={player.logSet}
    />
  );

  const muscleNames = (muscles: readonly MuscleId[]) =>
    muscles.map((muscle) => t(`library.muscles.${muscle}`)).join(', ');
  const isActive = state.status === 'working' || state.status === 'resting';
  const exerciseLine = isActive
    ? t('muscleMap.player.exerciseOf', {
        current: state.cursor.exerciseIndex + 1,
        total: plan.items.length,
      })
    : null;
  const finished = finishedItem(plan, state);

  return (
    <DarkScope>
      <Screen isScrollable={false} footer={footer}>
        <PlayerHeader
          planName={plan.name[locale]}
          exerciseLine={exerciseLine}
          done={done}
          total={total}
          onEnd={requestEnd}
          onShowSets={isActive ? () => setSheet('sets') : undefined}
          onHurts={isActive ? () => setSheet('pain') : undefined}
          onHide={isActive ? onHide : undefined}
        />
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
            logged={currentExerciseLogged(state)}
            onAdjustValue={player.adjustValue}
            onAdjustWeight={player.adjustWeight}
            onSwap={() => setSheet('swap')}
            hint={
              overload ? (
                <OverloadCard
                  suggestion={overload}
                  kind={item.kind}
                  draft={state.draft}
                  onApply={player.setDraft}
                />
              ) : null
            }
          />
        ) : null}
        {state.status === 'resting' && item ? (
          <RestPanel
            secondsLeft={player.restLeftSec}
            restSec={(finished ?? item).restSec}
            next={{
              name: item.exercise.name[locale],
              exercise: item.exercise,
              setLabel: t('player.setOf', { current: state.cursor.setNumber, total: item.sets }),
            }}
            finished={
              finished
                ? {
                    name: finished.exercise.name[locale],
                    muscles: muscleNames(finished.exercise.primaryMuscles),
                  }
                : null
            }
            onExtend={player.extendRest}
            onSkip={player.skipRest}
          />
        ) : null}
        {isActive && item ? (
          <>
            <SetsSheet
              isOpen={sheet === 'sets'}
              onClose={() => setSheet(null)}
              sessionId={state.sessionId}
              item={item}
              name={item.exercise.name[locale]}
              currentSet={state.cursor.setNumber}
              logged={currentExerciseLogged(state)}
            />
            <SwapSheet
              isOpen={sheet === 'swap'}
              onClose={() => setSheet(null)}
              exercise={item.exercise}
              onPick={pickSwap}
            />
            <PainSheet
              isOpen={sheet === 'pain'}
              onClose={() => setSheet(null)}
              exercise={item.exercise}
              canSkip={hasNextExercise(plan, state)}
              onSwap={pickSwap}
              onSkip={skipExercise}
              onEnd={() => {
                setSheet(null);
                requestEnd();
              }}
            />
          </>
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
              else {
                player.discard();
                onExit();
              }
            },
          }}
        />
      </Screen>
    </DarkScope>
  );
}
