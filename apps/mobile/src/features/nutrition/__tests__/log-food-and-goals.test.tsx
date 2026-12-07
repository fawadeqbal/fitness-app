import { fireEvent, screen } from '@testing-library/react-native';

import { createTestRepositories, renderWithApp } from '@/test-utils/render';

import { GoalsScreen } from '../screens/goals-screen';
import { LogFoodScreen } from '../screens/log-food-screen';

const mockBack = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn(), back: mockBack }) }));
jest.mock('@/lib/ids', () => {
  let n = 100;
  return { newId: () => `00000000-0000-4000-8000-${String((n += 1)).padStart(12, '0')}` };
});

describe('Log food', () => {
  it('searches, picks a portion and adds it to a meal, with undo', async () => {
    const repositories = createTestRepositories();
    await renderWithApp(<LogFoodScreen />, repositories);
    await fireEvent.changeText(await screen.findByLabelText('Search foods'), 'biryani');
    await fireEvent.press(await screen.findByRole('button', { name: /Chicken biryani/ }));
    expect(screen.getByLabelText('Portion: 280 g')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Bigger portion' }));
    expect(screen.getByLabelText('Portion: 350 g')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Dinner' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Add to Dinner' }));
    expect(await screen.findByText('Logged Chicken biryani')).toBeOnTheScreen();
    const [entry] = await repositories.meals.list();
    expect(entry).toMatchObject({ mealType: 'dinner', grams: 350, nutrients: { kcal: 578 } });
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(await repositories.meals.list()).toHaveLength(0);
  });

  it('says so when nothing matches, and validates a quick entry', async () => {
    const repositories = createTestRepositories();
    await renderWithApp(<LogFoodScreen />, repositories);
    await fireEvent.changeText(await screen.findByLabelText('Search foods'), 'zzz');
    expect(await screen.findByText(/No foods match "zzz"/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Add quick entry' }));
    expect(await screen.findByText(/Give it a short name/)).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText('Name'), 'Office cake');
    await fireEvent.changeText(screen.getByLabelText('Calories (kcal)'), '350');
    await fireEvent.press(screen.getByRole('button', { name: 'Add quick entry' }));
    expect(await screen.findByText('Logged Office cake')).toBeOnTheScreen();
    expect((await repositories.meals.list())[0]).toMatchObject({
      name: 'Office cake',
      nutrients: { kcal: 350 },
    });
  });

  it('lets the person go back from a picked food', async () => {
    await renderWithApp(<LogFoodScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: /Banana/ }));
    await fireEvent.press(screen.getByRole('button', { name: 'Choose another food' }));
    expect(screen.getByLabelText('Search foods')).toBeOnTheScreen();
  });
});

describe('Goals', () => {
  it('suggests targets from the answers, with the safety floor explained, and saves them', async () => {
    const repositories = createTestRepositories();
    await repositories.weights.save({
      id: '00000000-0000-4000-8000-000000000001',
      measuredAt: Date.now(),
      weightKg: 45,
    });
    await renderWithApp(<GoalsScreen />, repositories);
    await fireEvent.changeText(await screen.findByLabelText('Age (years)'), '60');
    await fireEvent.changeText(screen.getByLabelText('Height (cm)'), '150');
    await fireEvent.press(screen.getByRole('button', { name: 'Mostly sitting' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Lose fat' }));
    expect(await screen.findByLabelText('1,200 kcal a day')).toBeOnTheScreen();
    expect(screen.getByText(/the safe minimum/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Save goals' }));
    await screen.findByRole('button', { name: 'Save goals' });
    expect(mockBack).toHaveBeenCalled();
    const [saved] = await repositories.goals.list();
    expect(saved).toMatchObject({ goals: { kcal: 1200 }, profile: { ageYears: 60, goal: 'lose' } });
  });

  it('blocks a deficit for under-18s and shows nothing until the answers are valid', async () => {
    await renderWithApp(<GoalsScreen />);
    expect(await screen.findByRole('button', { name: 'Save goals' })).toBeDisabled();
    await fireEvent.changeText(screen.getByLabelText('Age (years)'), '16');
    await fireEvent.changeText(screen.getByLabelText('Height (cm)'), '170');
    await fireEvent.changeText(screen.getByLabelText('Weight (kg)'), '60');
    await fireEvent.press(screen.getByRole('button', { name: 'Male' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Lose fat' }));
    expect(await screen.findByText(/Under 18/)).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText('Age (years)'), '5');
    await fireEvent(screen.getByLabelText('Age (years)'), 'blur');
    expect(await screen.findByText(/Please check the numbers/)).toBeOnTheScreen();
  });
});
