import type { MealEntry } from '@fitness/core';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';

import { createMemoryHealthReader } from '@/lib/health-connect';
import { createTestRepositories, renderWithApp } from '@/test-utils/render';
import { testUuid } from '@/test-utils/test-ids';

import { NutritionTotals } from '../components/nutrition-totals';
import { EatScreen } from '../screens/eat-screen';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush, back: jest.fn() }) }));
jest.mock('@/lib/ids', () => {
  let n = 100;
  return { newId: () => `00000000-0000-4000-8000-${String((n += 1)).padStart(12, '0')}` };
});

const biryani: MealEntry = {
  id: testUuid(1),
  loggedAt: Date.now(),
  mealType: 'lunch',
  foodId: 'chicken-biryani',
  name: 'Chicken biryani',
  grams: 280,
  nutrients: { kcal: 462, proteinG: 25.2, carbsG: 56, fatG: 15.4 },
};

beforeEach(() => mockPush.mockClear());

describe('Eat', () => {
  it('teaches what to do when nothing is logged and offers one primary action', async () => {
    await renderWithApp(<EatScreen />);
    expect(
      await screen.findByRole('header', { name: 'Nothing logged yet today' }),
    ).toBeOnTheScreen();
    // Totals live on Your day: Eat keeps to logging.
    expect(screen.queryByLabelText('2,000 kcal left')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Day summary' }));
    expect(mockPush).toHaveBeenCalledWith('/your-day');
    await fireEvent.press(screen.getByRole('button', { name: 'Log food' }));
    expect(mockPush).toHaveBeenCalledWith('/eat/log');
    await fireEvent.press(screen.getByRole('button', { name: 'Calorie and water goals' }));
    expect(mockPush).toHaveBeenCalledWith('/eat/goals');
  });

  it("shows today's meals, and removing one can be undone", async () => {
    const repositories = createTestRepositories();
    await repositories.meals.save(biryani);
    await renderWithApp(<EatScreen />, repositories);
    expect(await screen.findByText('Chicken biryani')).toBeOnTheScreen();
    expect(screen.getByTestId('meal-lunch')).toHaveTextContent(/Lunch.*462 kcal/);
    await fireEvent.press(screen.getByRole('button', { name: 'Remove Chicken biryani' }));
    expect(await screen.findByText('Removed Chicken biryani')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(await screen.findByText('Chicken biryani')).toBeOnTheScreen();
    expect(await repositories.meals.list()).toEqual([biryani]);
  });

  it('adds a glass of water with one tap, and the glass can be undone', async () => {
    const repositories = createTestRepositories();
    await renderWithApp(<EatScreen />, repositories);
    await fireEvent.press(await screen.findByRole('button', { name: 'Add a glass of water' }));
    expect(await screen.findByText('Added 250 ml of water')).toBeOnTheScreen();
    await waitFor(async () => expect(await repositories.water.list()).toHaveLength(1));
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(async () => expect(await repositories.water.list()).toHaveLength(0));
  });

  it('shows an error with retry when the log cannot load', async () => {
    const repositories = createTestRepositories();
    const list = jest.spyOn(repositories.meals, 'list').mockRejectedValueOnce(new Error('disk'));
    await renderWithApp(<EatScreen />, repositories);
    expect(await screen.findByText("We couldn't load your food log.")).toBeOnTheScreen();
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Try again' })));
    expect(
      await screen.findByRole('header', { name: 'Nothing logged yet today' }),
    ).toBeOnTheScreen();
    expect(list).toHaveBeenCalledTimes(2);
  });
});

describe('Day totals (on Your day)', () => {
  const runNow = (_message: string, action: () => void) => action();

  it('shows calories eaten and left, and macros', async () => {
    const repositories = createTestRepositories();
    await repositories.meals.save(biryani);
    await renderWithApp(<NutritionTotals run={runNow} />, repositories);
    expect(await screen.findByTestId('calories-card')).toHaveTextContent(/Eaten462/);
    expect(screen.getByLabelText('1,538 kcal left')).toBeOnTheScreen();
    expect(screen.getByLabelText('Protein 25 of 100 grams')).toBeOnTheScreen();
  });

  it('adds water with one tap, celebrates the goal, and removes the last drink', async () => {
    const repositories = createTestRepositories();
    await renderWithApp(<NutritionTotals run={runNow} />, repositories);
    const glass = await screen.findByRole('button', { name: 'Add a glass (250 ml)' });
    for (let i = 0; i < 10; i += 1) await fireEvent.press(glass);
    expect(await screen.findByText('Water goal reached. Nicely done!')).toBeOnTheScreen();
    expect(screen.getByText('2,500 / 2,500 ml')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Remove last drink' }));
    expect(await screen.findByText('2,250 / 2,500 ml')).toBeOnTheScreen();
    expect(await repositories.water.list()).toHaveLength(9);
  });

  it('shows calories burned from Health Connect beside what was eaten, without raising the target', async () => {
    const dayStart = new Date().setHours(0, 0, 0, 0);
    const health = createMemoryHealthReader({
      granted: ['activeCalories'],
      history: { activeCalories: [{ at: dayStart + 60_000, value: 699 }] },
    });
    await renderWithApp(<NutritionTotals run={runNow} />, createTestRepositories({ health }));
    expect(await screen.findByText('Burned (Health Connect)')).toBeOnTheScreen();
    await waitFor(() =>
      expect(screen.getByTestId('calories-card')).toHaveTextContent(/Burned \(Health Connect\)699/),
    );
    expect(screen.getByLabelText('2,000 kcal left')).toBeOnTheScreen();
  });
});
