import type { AgendaDay, PlannedActivity, TrainingSpot, WorkoutPlan } from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { EmptyState, Segmented, Stack } from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAgendaActions, type AgendaItem } from '../hooks/use-agenda-actions';
import { useEntryName } from '../hooks/use-entry-name';
import { useItemMenu } from '../hooks/use-item-menu';
import { ActionsSheet } from './actions-sheet';
import { ActivitySheet } from './activity-sheet';
import { ACTIVITY_ICON } from './activity-look';
import { AgendaCard } from './agenda-card';
import { MoveSheet } from './move-sheet';

const SPOTS: readonly TrainingSpot[] = ['home', 'gym'];

interface DayAgendaProps {
  day: AgendaDay;
  label: string;
  isToday: boolean;
  onPlace: (day: string, spot: TrainingSpot) => void;
  run: (message: string, action: () => void, undo: () => void) => void;
}

/** A day's cards: the generated workout first, then what the person added, in order. */
export function DayAgenda({ day, label, isToday, onPlace, run }: DayAgendaProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const nameOf = useEntryName();
  const actions = useAgendaActions(run);
  const [menuFor, setMenuFor] = useState<AgendaItem | null>(null);
  const [moving, setMoving] = useState<AgendaItem | null>(null);
  const [editing, setEditing] = useState<PlannedActivity | null>(null);

  const items: AgendaItem[] = [
    ...(day.plan ? [{ kind: 'plan' as const, day: day.day, plan: day.plan }] : []),
    ...day.entries.map(({ entry, plan }) => ({
      kind: 'entry' as const,
      day: day.day,
      entry,
      plan,
    })),
  ];
  const titleOf = (item: AgendaItem) =>
    item.kind === 'plan' ? item.plan.name[locale] : nameOf(item.entry);
  const workoutMeta = (plan: WorkoutPlan | null) =>
    plan
      ? t('play.quick.meta', { count: plan.items.length, minutes: plan.estimatedMinutes })
      : t('planner.editor.emptyTitle');
  const movesLine = (plan: WorkoutPlan) =>
    plan.items.map((item) => item.exercise.name[locale]).join(' · ');

  const menuActions = useItemMenu({
    actions,
    dayLabel: label,
    onEditActivity: setEditing,
    onMove: setMoving,
  });

  return (
    <Stack gap="md">
      {day.plan ? (
        <Segmented
          label={t('planAhead.placeLabel', { day: label })}
          options={SPOTS.map((value) => ({ value, label: t(`planAhead.places.${value}`) }))}
          value={day.spot}
          onChange={(spot) => onPlace(day.day, spot)}
        />
      ) : null}
      {items.length === 0 ? (
        <EmptyState
          icon="rest"
          illustration="calendar"
          title={t('planner.freeTitle')}
          body={t('planner.freeBody')}
        />
      ) : null}
      {items.map((item) => {
        const key = item.kind === 'plan' ? 'plan' : item.entry.id;
        const common = {
          title: titleOf(item),
          actionsLabel: t('planner.actions', { name: titleOf(item) }),
          onActions: () => setMenuFor(item),
          testID: `agenda-${key}`,
        };
        if (item.kind === 'entry' && item.entry.kind === 'activity') {
          const activity = item.entry;
          return (
            <AgendaCard
              key={key}
              {...common}
              icon={ACTIVITY_ICON[activity.activity]}
              iconTone={activity.doneAt === null ? 'drink' : 'success'}
              meta={t('planner.activityMeta', { minutes: activity.durationMin })}
              {...(activity.doneAt === null
                ? {}
                : { tag: { label: t('planner.doneTag'), tone: 'success', icon: 'check' } })}
              onOpen={() => setEditing(activity)}
              openHint={t('planner.edit')}
            />
          );
        }
        const plan = item.plan;
        return (
          <AgendaCard
            key={key}
            {...common}
            icon="train"
            iconTone={item.kind === 'plan' ? 'brand' : 'move'}
            meta={workoutMeta(plan)}
            {...(plan ? { detail: movesLine(plan) } : {})}
            tag={
              item.kind === 'plan'
                ? { label: t('planner.generatedTag'), tone: 'brand', icon: 'sparkles' }
                : { label: t('planner.addedTag'), tone: 'move', icon: 'personAdd' }
            }
            onOpen={() =>
              plan && item.kind === 'plan' ? actions.preview(plan.id) : actions.editWorkout(item)
            }
            openHint={t(item.kind === 'plan' ? 'planner.preview' : 'planner.edit')}
            {...(isToday && plan
              ? { start: { label: t('planner.start'), onPress: () => actions.start(plan.id) } }
              : {})}
          />
        );
      })}
      <ActionsSheet
        title={menuFor ? titleOf(menuFor) : null}
        actions={menuFor ? menuActions(menuFor) : []}
        onClose={() => setMenuFor(null)}
      />
      <MoveSheet
        fromDay={moving?.day ?? null}
        onPick={(toDay) => moving && actions.moveTo(moving, toDay)}
        onClose={() => setMoving(null)}
      />
      {editing ? (
        <ActivitySheet
          key={editing.id}
          mode="edit"
          day={editing.day}
          activity={editing}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </Stack>
  );
}
