import { addDays, DAYS_PER_WEEK, weekDates, weekStartOf, type TrainingSpot } from '@fitness/core';
import {
  Button,
  EmptyState,
  ErrorState,
  IconButton,
  Screen,
  SectionHeader,
  Skeleton,
  Stack,
  Text,
  Toast,
  WeekDayPicker,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAgenda, useTrainingProfile, useUpdateCheckIn } from '@/features/plan';
import { useUndoable } from '@/hooks/use-undoable';

import { ActivitySheet } from '../components/activity-sheet';
import { AddSheet } from '../components/add-sheet';
import { DayAgenda } from '../components/day-agenda';
import { useDayLabels } from '../hooks/use-day-labels';

/**
 * The weekly calendar: pick a day, see everything on it (the generated workout and anything the
 * person added), and add, edit, move or remove any of it. One primary action: add to the day.
 */
export function WeekPlannerScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const labels = useDayLabels();
  const profile = useTrainingProfile();
  const [weekStart, setWeekStart] = useState(() => weekStartOf(labels.today));
  const [selected, setSelected] = useState(labels.today);
  const [isAdding, setAdding] = useState(false);
  const [isAddingActivity, setAddingActivity] = useState(false);
  const agenda = useAgenda(weekStart);
  const updateCheckIn = useUpdateCheckIn();
  const { toast, run } = useUndoable();
  const dates = weekDates(weekStart);
  const day = agenda.data?.find((candidate) => candidate.day === selected);
  const isThisWeek = weekStart === weekStartOf(labels.today);

  const goToWeek = (start: string) => {
    setWeekStart(start);
    setSelected(start === weekStartOf(labels.today) ? labels.today : start);
  };
  const setPlace = (date: string, place: TrainingSpot) =>
    updateCheckIn.mutate({ day: date, place });

  return (
    <Screen
      title={t('planner.title')}
      onBack={router.back}
      backLabel={t('common.back')}
      footer={
        <Button
          label={t('planner.add', { day: labels.long(selected) })}
          size="lg"
          leadingIcon="add"
          onPress={() => setAdding(true)}
          testID="planner-add"
        />
      }
      {...(toast
        ? {
            toast: (
              <Toast
                message={toast.message}
                icon="calendar"
                action={{ label: t('common.undo'), onPress: toast.onUndo }}
              />
            ),
          }
        : {})}
    >
      <Stack direction="row" align="center" gap="sm">
        <IconButton
          icon="chevronBack"
          accessibilityLabel={t('planner.previousWeek')}
          onPress={() => goToWeek(addDays(weekStart, -DAYS_PER_WEEK))}
        />
        <Stack grow align="center">
          <Text variant="bodyStrong" accessibilityRole="header">
            {labels.range(weekStart, addDays(weekStart, DAYS_PER_WEEK - 1))}
          </Text>
        </Stack>
        <IconButton
          icon="forward"
          accessibilityLabel={t('planner.nextWeek')}
          onPress={() => goToWeek(addDays(weekStart, DAYS_PER_WEEK))}
        />
      </Stack>
      <WeekDayPicker
        accessibilityLabel={t('planner.daysLabel')}
        selectedKey={selected}
        onSelect={setSelected}
        days={dates.map((date) => {
          const found = agenda.data?.find((candidate) => candidate.day === date);
          const count = found ? (found.plan ? 1 : 0) + found.entries.length : 0;
          return {
            key: date,
            weekday: labels.weekday(date),
            date: labels.date(date),
            isToday: date === labels.today,
            plannedCount: count,
            accessibilityLabel: t('planner.dayA11y', { day: labels.spoken(date), count }),
          };
        })}
      />
      {isThisWeek ? null : (
        <Button
          label={t('planner.thisWeek')}
          variant="ghost"
          size="sm"
          onPress={() => goToWeek(weekStartOf(labels.today))}
        />
      )}
      <SectionHeader title={labels.long(selected)} />
      {agenda.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={5} /> : null}
      {agenda.isError ? (
        <ErrorState
          message={t('planAhead.loadError')}
          retryLabel={t('common.retry')}
          onRetry={() => void agenda.refetch()}
        />
      ) : null}
      {day ? (
        <DayAgenda
          day={day}
          label={labels.long(selected)}
          isToday={selected === labels.today}
          onPlace={setPlace}
          run={run}
        />
      ) : null}
      {profile.isSuccess && !profile.data ? (
        <EmptyState
          icon="calendar"
          illustration="calendar"
          title={t('planAhead.emptyTitle')}
          body={t('planAhead.emptyBody')}
          action={{ label: t('planAhead.emptyAction'), onPress: () => router.push('/onboarding') }}
        />
      ) : null}
      <AddSheet
        day={isAdding ? selected : null}
        dayLabel={labels.long(selected)}
        onClose={() => setAdding(false)}
        onActivity={() => setAddingActivity(true)}
        onWorkoutCreated={(entryId) =>
          router.push({ pathname: '/plan/workout/[entryId]', params: { entryId } })
        }
      />
      {isAddingActivity ? (
        <ActivitySheet mode="plan" day={selected} onClose={() => setAddingActivity(false)} />
      ) : null}
    </Screen>
  );
}
