import { screen } from '@testing-library/react-native';

import { renderWithApp } from '@/test-utils/render';

import { WeekCard } from '../components/week-card';

const MS_PER_DAY = 86_400_000;
const monday = new Date(2026, 10, 30).getTime();
const week = (totals: number[]) =>
  totals.map((total, index) => ({ dayStart: monday + index * MS_PER_DAY, total }));

describe('WeekCard', () => {
  it('says how many planned workouts are done this week', async () => {
    await renderWithApp(
      <WeekCard
        minutesByDay={week([25, 0, 0, 0, 0, 0, 0])}
        trainingDays={[0, 2, 4]}
        at={monday + 2 * MS_PER_DAY + 1}
      />,
    );
    expect(screen.getByRole('header', { name: 'This week' })).toBeOnTheScreen();
    expect(screen.getByLabelText('1 of 3 workouts')).toBeOnTheScreen();
  });
});
