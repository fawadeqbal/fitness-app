import type { LoggedSet } from '@fitness/core';
import { screen } from '@testing-library/react-native';

import { createTestRepositories, renderWithApp } from '@/test-utils/render';
import { testUuid } from '@/test-utils/test-ids';

import { ExerciseScreen } from '../screens/exercise-screen';

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn(), back: jest.fn() }) }));

const DAY_MS = 86_400_000;

async function seed(sessions: readonly { daysAgo: number; weightKg: number; reps: number[] }[]) {
  const repositories = createTestRepositories();
  const today = Date.now();
  let id = 0;
  for (const [index, session] of sessions.entries()) {
    const sessionId = testUuid(900 + index);
    const startedAt = today - session.daysAgo * DAY_MS;
    await repositories.workoutLog.saveSession({
      id: sessionId,
      planId: 'plan',
      startedAt,
      finishedAt: startedAt + 1,
    });
    for (const [setIndex, reps] of session.reps.entries()) {
      id += 1;
      const set: LoggedSet = {
        id: testUuid(id),
        sessionId,
        exerciseId: 'goblet-squat',
        setNumber: setIndex + 1,
        value: reps,
        kind: 'reps',
        weightKg: session.weightKg,
        completedAt: startedAt + setIndex,
      };
      await repositories.workoutLog.saveSet(set);
    }
  }
  return repositories;
}

describe('Exercise history', () => {
  it('shows records, a 1RM chart and recent sessions', async () => {
    const repositories = await seed([
      { daysAgo: 7, weightKg: 12, reps: [10, 10] },
      { daysAgo: 2, weightKg: 14, reps: [8, 6] },
    ]);
    await renderWithApp(<ExerciseScreen exerciseId="goblet-squat" />, repositories);
    expect(await screen.findByRole('header', { name: 'Your history' })).toBeOnTheScreen();
    expect(screen.getByLabelText('Best set, 14 kg × 8')).toBeOnTheScreen();
    expect(screen.getByLabelText('Est. 1-rep max, 17.7 kg')).toBeOnTheScreen();
    expect(screen.getByLabelText('Best session volume, 240 kg')).toBeOnTheScreen();
    expect(screen.getByLabelText('Most reps in a set, 10 reps')).toBeOnTheScreen();
    expect(
      screen.getByRole('image', {
        name: 'Estimated 1-rep max over 2 sessions: from 16 kg to 17.7 kg',
      }),
    ).toBeOnTheScreen();
    expect(screen.getAllByText('2 sets')).toHaveLength(2);
  });

  it('explains what will appear before the first log', async () => {
    await renderWithApp(<ExerciseScreen exerciseId="goblet-squat" />);
    expect(
      await screen.findByText('Log this exercise once and your records and progress show up here.'),
    ).toBeOnTheScreen();
  });

  it('asks for a second session before drawing a line', async () => {
    const repositories = await seed([{ daysAgo: 1, weightKg: 12, reps: [10] }]);
    await renderWithApp(<ExerciseScreen exerciseId="goblet-squat" />, repositories);
    expect(await screen.findByText('Two sessions draw a line. Keep going!')).toBeOnTheScreen();
  });
});
