import type { MealEntry } from '@fitness/core';
import { act, fireEvent, screen } from '@testing-library/react-native';

import { createTestRepositories, renderWithApp } from '@/test-utils/render';
import { testUuid } from '@/test-utils/test-ids';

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
    expect(screen.getByLabelText('2,000 kcal left')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Log food' }));
    expect(mockPush).toHaveBeenCalledWith('/eat/log');
    await fireEvent.press(screen.getByRole('button', { name: 'Calorie and water goals' }));
    expect(mockPush).toHaveBeenCalledWith('/eat/goals');
  });

  it("shows today's meals with totals, and removing one can be undone", async () => {
    const repositories = createTestRepositories();
    await repositories.meals.save(biryani);
    await renderWithApp(<EatScreen />, repositories);
    expect(await screen.findByText('Chicken biryani')).toBeOnTheScreen();
    expect(screen.getByText('462 eaten')).toBeOnTheScreen();
    expect(screen.getByLabelText('1,538 kcal left')).toBeOnTheScreen();
    expect(screen.getByLabelText('Protein 25 of 100 grams')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Remove Chicken biryani' }));
    expect(await screen.findByText('Removed Chicken biryani')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(await screen.findByText('Chicken biryani')).toBeOnTheScreen();
    expect(await repositories.meals.list()).toEqual([biryani]);
  });

  it('adds water with one tap, celebrates the goal, and removes the last drink', async () => {
    const repositories = createTestRepositories();
    await renderWithApp(<EatScreen />, repositories);
    const bottle = await screen.findByRole('button', { name: 'Add a bottle (500 ml)' });
    for (let i = 0; i < 5; i += 1) await fireEvent.press(bottle);
    expect(await screen.findByText('Water goal reached. Nicely done!')).toBeOnTheScreen();
    expect(screen.getByText('2,500 / 2,500 ml')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Remove last drink' }));
    expect(await screen.findByText('2,000 / 2,500 ml')).toBeOnTheScreen();
    expect(await repositories.water.list()).toHaveLength(4);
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
