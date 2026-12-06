import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { BodyStage } from '../body/body-stage';
import { FilterChip } from '../components/chip';
import { NumberBadge } from '../components/number-badge';
import { Rail } from '../components/rail';
import { BrowseCard } from '../patterns/browse-card';
import { EXERCISE_ROW_MAX_LINES, ExerciseRow } from '../patterns/exercise-row';
import { PlayTile } from '../patterns/play-tile';
import { Text } from '../primitives/text';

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

  it('wraps a long name and details instead of cutting them off', async () => {
    const title = 'Single-arm dumbbell Romanian deadlift with pause';
    const subtitle = 'Barbell + Bench + Squat rack · Intermediate';
    await render(
      <ExerciseRow
        title={title}
        subtitle={subtitle}
        primary={['hamstrings']}
        secondary={[]}
        onPress={jest.fn()}
      />,
    );
    const lines = (text: string) =>
      screen.getByText(text, { includeHiddenElements: true }).props.numberOfLines;
    expect(lines(title)).toBe(EXERCISE_ROW_MAX_LINES);
    expect(lines(subtitle)).toBe(EXERCISE_ROW_MAX_LINES);
  });
});

describe('NumberBadge', () => {
  it('shows the step number', async () => {
    await render(<NumberBadge value={2} />);
    expect(screen.getByText('2', { includeHiddenElements: true })).toBeTruthy();
  });
});

describe('BodyStage', () => {
  it('keeps the base under a live view until it has drawn, with a footer', async () => {
    await render(
      <BodyStage
        size="md"
        base={<Text>2D body</Text>}
        live={<Text>3D body</Text>}
        isLiveShown={false}
        footer={<Text>3D body · 9.1 MB</Text>}
      />,
    );
    expect(screen.getByText('2D body')).toBeTruthy();
    expect(screen.getByText('3D body · 9.1 MB')).toBeTruthy();
    await render(<BodyStage size="lg" base={<Text>2D body</Text>} isLiveShown />);
    expect(screen.getByText('2D body')).toBeTruthy();
  });

  it('stretches the live view to the whole stage, so a web view never collapses to zero width', async () => {
    await render(
      <BodyStage size="md" base={<Text>2D body</Text>} live={<Text>3D body</Text>} isLiveShown />,
    );
    const style = StyleSheet.flatten(screen.getByTestId('body-stage-live').props.style);
    expect(style.alignItems ?? 'stretch').toBe('stretch');
  });

  it('plays a quick workout from the whole tile, reading its badge', async () => {
    const onPress = jest.fn();
    await render(
      <PlayTile
        title="Quick legs"
        meta="4 moves · 14 min"
        muscles={['quads', 'hamstrings']}
        badge="Fresh"
        onPress={onPress}
        testID="quick-legs"
      />,
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Quick legs, 4 moves · 14 min, Fresh' }),
    );
    expect(onPress).toHaveBeenCalledTimes(1);
    await render(
      <Rail accessibilityLabel="Quick workouts">
        <PlayTile title="Quick core" meta="3 moves" muscles={[]} onPress={jest.fn()} />
      </Rail>,
    );
    expect(screen.getByLabelText('Quick workouts')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Quick core, 3 moves' })).toBeTruthy();
  });
});
