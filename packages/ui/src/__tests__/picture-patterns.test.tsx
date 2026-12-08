import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { Tag, TagRow } from '../components/tag';
import { ExerciseRow } from '../patterns/exercise-row';
import { PictureCard } from '../patterns/picture-card';
import { PosterCard } from '../patterns/poster-card';

const picture = { uri: 'file:///pec-deck.jpg' };

describe('image-led patterns', () => {
  it('reads a picture card by its badge, title, line and tags, and opens it', async () => {
    const onPress = jest.fn();
    await render(
      <PictureCard
        picture={picture}
        badge="Fresh"
        title="Pec deck"
        meta="6 moves · 20 min"
        tags={['Strength', 'Chest']}
        onPress={onPress}
      />,
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Fresh, Pec deck, 6 moves · 20 min, Strength, Chest' }),
    );
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('holds its own buttons as a hero card without becoming one big button', async () => {
    await render(
      <PictureCard picture={picture} size="hero" title="Push day" testID="hero">
        <Text>Start workout</Text>
      </PictureCard>,
    );
    expect(screen.getByTestId('hero')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Start workout')).toBeTruthy();
  });

  it('opens a poster card named by its words', async () => {
    const onPress = jest.fn();
    await render(
      <PosterCard
        picture={picture}
        title="Train by muscle"
        subtitle="Tap a muscle to see its moves"
        onPress={onPress}
      />,
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Train by muscle, Tap a muscle to see its moves' }),
    );
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('shows tags as words', async () => {
    await render(<Tag label="Isolation" />);
    expect(screen.getByText('Isolation')).toBeTruthy();
    await render(<TagRow labels={['Cardio', 'Full body']} />);
    expect(screen.getByText('Full body')).toBeTruthy();
  });

  it('turns an exercise row with a picture into the picture row, tags read with the name', async () => {
    const onPress = jest.fn();
    await render(
      <ExerciseRow
        title="Barbell curl"
        subtitle="Barbell · Beginner"
        primary={['biceps']}
        secondary={[]}
        picture={picture}
        tags={['Strength', 'Biceps']}
        badge="Popular"
        onPress={onPress}
      />,
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Barbell curl, Popular, Strength, Biceps' }),
    );
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Barbell · Beginner')).toBeNull();
  });
});
