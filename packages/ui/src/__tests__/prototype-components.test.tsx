import { fireEvent, render, screen } from '@testing-library/react-native';

import { ChartLegend } from '../charts/chart-legend';
import { Avatar } from '../components/avatar';
import { Button } from '../components/button';
import { DarkScope } from '../components/dark-scope';
import { IconBadge } from '../components/icon-badge';
import { ListGroup } from '../components/list-group';
import { Pill } from '../components/pill';
import { Screen } from '../components/screen';
import { SearchField } from '../components/search-field';
import { Segmented } from '../components/segmented';
import { TabBar } from '../components/tab-bar';
import { TextField } from '../components/text-field';
import { CoachHeader } from '../patterns/coach-header';
import { ExerciseRow } from '../patterns/exercise-row';
import { HeroCard } from '../patterns/hero-card';
import { WaterGlass } from '../patterns/water-glass';
import { Icon, type IconTone } from '../primitives/icon';
import { Text, type TextTone } from '../primitives/text';

describe('identity and labels', () => {
  it('shows initials for a name, with an optional ring', async () => {
    await render(<Avatar name="Ayesha Khan" size="lg" hasRing />);
    expect(screen.getByText('AK', { includeHiddenElements: true })).toBeTruthy();
    await render(<Avatar name="Bilal" />);
    expect(screen.getByText('B', { includeHiddenElements: true })).toBeTruthy();
  });

  it.each(['neutral', 'brand', 'move', 'eat', 'drink', 'xp', 'success'] as const)(
    'renders a %s pill with an icon',
    async (tone) => {
      await render(
        <Pill tone={tone} icon="streak">
          3 weeks
        </Pill>,
      );
      expect(screen.getByText('3 weeks')).toBeOnTheScreen();
    },
  );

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
  ] as const)('renders a %s icon badge', async (tone) => {
    await render(<IconBadge icon="trophy" tone={tone} size="xl" isFilled />);
    expect(screen.toJSON()).toBeTruthy();
  });

  it('explains chart marks in a legend', async () => {
    await render(
      <ChartLegend
        items={[
          { label: 'Readings', mark: 'dot' },
          { label: 'Trend', mark: 'line' },
        ]}
      />,
    );
    expect(screen.getByText('Readings')).toBeOnTheScreen();
    expect(screen.getByText('Trend')).toBeOnTheScreen();
  });

  const textTones: TextTone[] = [
    'secondary',
    'tertiary',
    'onDanger',
    'warning',
    'eat',
    'drink',
    'onBrandSoft',
    'onMoveSoft',
    'onEatSoft',
    'onDrinkSoft',
    'onXpSoft',
    'inverse',
  ];
  it.each(textTones)('renders text tone %s', async (tone) => {
    await render(<Text tone={tone}>Hello</Text>);
    expect(screen.getByText('Hello')).toBeOnTheScreen();
  });

  const iconTones: IconTone[] = ['onDanger', 'brand', 'onXp', 'warning', 'onMoveSoft'];
  it.each(iconTones)('renders icon tone %s', async (tone) => {
    await render(<Icon name="check" tone={tone} accessibilityLabel="Done" />);
    expect(screen.getByLabelText('Done')).toBeOnTheScreen();
  });
});

describe('navigation and inputs', () => {
  it('switches tabs and marks the active one', async () => {
    const onToday = jest.fn();
    const onTrain = jest.fn();
    await render(
      <TabBar
        accessibilityLabel="Main"
        items={[
          { key: 'today', label: 'Today', icon: 'today', isActive: true, onPress: onToday },
          { key: 'train', label: 'Train', icon: 'train', isActive: false, onPress: onTrain },
        ]}
      />,
    );
    expect(screen.getByRole('tab', { name: 'Today' })).toBeSelected();
    await fireEvent.press(screen.getByRole('tab', { name: 'Train' }));
    expect(onTrain).toHaveBeenCalledTimes(1);
  });

  it('picks one segment', async () => {
    const onChange = jest.fn();
    await render(
      <Segmented
        label="Body side"
        isCompact
        value="front"
        onChange={onChange}
        options={[
          { value: 'front', label: 'Front' },
          { value: 'back', label: 'Back' },
        ]}
      />,
    );
    expect(screen.getByRole('radio', { name: 'Front' })).toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: 'Back' }));
    expect(onChange).toHaveBeenCalledWith('back');
  });

  it('searches with a labelled field', async () => {
    const onChangeText = jest.fn();
    await render(
      <SearchField label="Search" placeholder="Squat, row…" value="" onChangeText={onChangeText} />,
    );
    await fireEvent.changeText(screen.getByLabelText('Search'), 'squat');
    expect(onChangeText).toHaveBeenCalledWith('squat');
  });

  it('shows focus on a text field and reports blur', async () => {
    const onBlur = jest.fn();
    await render(
      <TextField label="Email" value="" onChangeText={jest.fn()} onBlur={onBlur} isLabelHidden />,
    );
    const field = screen.getByLabelText('Email');
    await fireEvent(field, 'focus');
    await fireEvent(field, 'blur');
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it('gives pushed screens a back button, a title and a footer', async () => {
    const onBack = jest.fn();
    await render(
      <Screen title="Goals" onBack={onBack} footer={<Text>Save</Text>} isPinnedToEnd>
        <Text>Body</Text>
      </Screen>,
    );
    expect(screen.getByRole('header', { name: 'Goals' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    expect(onBack).toHaveBeenCalledTimes(1);
    await render(
      <Screen isScrollable={false} topBar={<Text>Bar</Text>}>
        <Text>Fixed</Text>
      </Screen>,
    );
    expect(screen.getByText('Fixed')).toBeOnTheScreen();
  });

  it.each(['secondary', 'move', 'danger', 'drink', 'neutral', 'brandSoft', 'ghost'] as const)(
    'renders a %s button in every size',
    async (variant) => {
      for (const size of ['sm', 'md', 'lg', 'player'] as const) {
        await render(<Button label="Go" variant={variant} size={size} onPress={jest.fn()} />);
        expect(screen.getByRole('button', { name: 'Go' })).toBeOnTheScreen();
      }
    },
  );
});

describe('content patterns', () => {
  it('groups rows and renders the dark scope', async () => {
    await render(
      <DarkScope>
        <ListGroup>
          <Text>Row one</Text>
          <Text>Row two</Text>
        </ListGroup>
      </DarkScope>,
    );
    expect(screen.getByText('Row two')).toBeOnTheScreen();
  });

  it('opens an exercise from its row', async () => {
    const onPress = jest.fn();
    await render(
      <ExerciseRow
        title="Goblet squat"
        subtitle="Dumbbell · Beginner"
        primary={['quads']}
        secondary={['glutes']}
        onPress={onPress}
        accessibilityHint="Opens the exercise"
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: /Goblet squat/ }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('heads a hero card and the coach chat', async () => {
    await render(
      <HeroCard eyebrow="Today" title="Full body B" meta="35 min" details={<Text>Legs</Text>}>
        <Text>Start</Text>
      </HeroCard>,
    );
    expect(screen.getByText('Full body B')).toBeOnTheScreen();
    await render(<CoachHeader name="Max" status="Online" action={<Text>Menu</Text>} />);
    expect(screen.getByText('Max')).toBeOnTheScreen();
  });

  it('fills the water glass within bounds', async () => {
    await render(<WaterGlass progress={1.5} />);
    expect(screen.toJSON()).toBeTruthy();
  });
});
