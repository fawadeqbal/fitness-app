import { updateMove, type PlannedWorkout } from '@fitness/core';
import { Button } from '@fitness/ui';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { createTestRepositories, renderWithApp } from '@/test-utils/render';
import { testUuid } from '@/test-utils/test-ids';

import { useChangeWorkout, usePlannedEntries } from '../index';

const ENTRY = testUuid(7);
const WORKOUT: PlannedWorkout = {
  id: ENTRY,
  day: '2026-12-07',
  kind: 'workout',
  name: null,
  addedAt: 0,
  moves: [
    {
      exerciseId: 'goblet-squat',
      kind: 'reps',
      sets: 3,
      target: 10,
      targetWeightKg: null,
      restSec: 60,
    },
  ],
};

/** Two stepper taps that land before the screen re-renders, so both see the same `workout`. */
function TwoQuickTaps() {
  const entries = usePlannedEntries();
  const found = entries.data?.find((entry) => entry.id === ENTRY);
  const workout = found?.kind === 'workout' ? found : WORKOUT;
  const changeWorkout = useChangeWorkout(workout);
  if (!entries.isSuccess) return null;
  return (
    <Button
      label="Two quick taps"
      onPress={() => {
        changeWorkout((current) => updateMove(current, 'goblet-squat', { sets: 4 }));
        changeWorkout((current) => updateMove(current, 'goblet-squat', { targetWeightKg: 2.5 }));
      }}
    />
  );
}

describe('useChangeWorkout', () => {
  it('builds each change on the one before, even before the screen catches up', async () => {
    const repositories = createTestRepositories();
    await repositories.plannedEntries.save(WORKOUT);
    await renderWithApp(<TwoQuickTaps />, repositories);
    await fireEvent.press(await screen.findByRole('button', { name: 'Two quick taps' }));
    await waitFor(async () => {
      const [entry] = await repositories.plannedEntries.list();
      expect(entry?.kind === 'workout' ? entry.moves[0] : null).toMatchObject({
        sets: 4,
        targetWeightKg: 2.5,
      });
    });
  });
});
