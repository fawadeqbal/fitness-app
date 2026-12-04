import { fireEvent, render, screen } from '@testing-library/react-native';

import { FilterChip } from '../components/chip';
import { BrowseCard } from '../patterns/browse-card';
import { ExerciseRow } from '../patterns/exercise-row';

describe('library patterns', () => {
  it.each([
    'neutral',
    'brand',
    'move',
    'eat',
    'drink',
    'xp',
    'xpSolid',
    'success',
    'danger',
  ] as const)('opens a %s browse card and reads its count', async (tone) => {
    const onPress = jest.fn();
    await render(
      <BrowseCard icon="yoga" tone={tone} title="Yoga" meta="7 moves" onPress={onPress} />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Yoga, 7 moves' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('shows a muscle card with the body and a default tile without a tone', async () => {
    await render(<BrowseCard muscle="glutes" title="Glutes" meta="24 moves" onPress={jest.fn()} />);
    expect(screen.getByRole('button', { name: 'Glutes, 24 moves' })).toBeTruthy();
    await render(<BrowseCard icon="train" title="Machine" meta="9 moves" onPress={jest.fn()} />);
    expect(screen.getByRole('button', { name: 'Machine, 9 moves' })).toBeTruthy();
  });

  it('removes a filter with a named button', async () => {
    const onRemove = jest.fn();
    await render(<FilterChip label="Yoga" removeLabel="Remove filter Yoga" onRemove={onRemove} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Remove filter Yoga' }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('reads a 3D badge with the exercise name', async () => {
    await render(
      <ExerciseRow
        title="Goblet squat"
        badge="3D"
        subtitle="Kettlebell · Beginner"
        primary={['quads']}
        secondary={[]}
        onPress={jest.fn()}
      />,
    );
    expect(
      screen.getByRole('button', { name: 'Goblet squat, 3D, Kettlebell · Beginner' }),
    ).toBeTruthy();
  });
});
