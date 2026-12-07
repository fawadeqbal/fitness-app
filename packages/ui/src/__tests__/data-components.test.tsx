import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { Section } from '../components/section-header';
import { TabBar } from '../components/tab-bar';
import { ChartCard } from '../data/chart-card';
import { METRIC_EMPTY, MetricGrid, MetricTile } from '../data/metric-tile';
import { TrendDelta } from '../data/trend-delta';
import { MiniPlayer } from '../patterns/mini-player';

describe('Section', () => {
  it('titles its content as a heading with an optional action', async () => {
    const onPress = jest.fn();
    await render(
      <Section
        title="Your body today"
        subtitle="From Health Connect"
        action={{ label: 'See history', onPress, testID: 'see-history' }}
      >
        <Text>Content</Text>
      </Section>,
    );
    expect(screen.getByRole('header', { name: 'Your body today' })).toBeOnTheScreen();
    expect(screen.getByText('From Health Connect')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'See history' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Content')).toBeOnTheScreen();
  });
});

describe('MetricTile', () => {
  it('reads label, value, unit and change as one sentence', async () => {
    await render(
      <MetricGrid>
        <MetricTile
          icon="walk"
          tone="move"
          label="Distance"
          value="24.6"
          unit="km"
          delta={{ direction: 'up', label: 'up 2.8 km', isGood: true }}
          caption="This week"
        />
      </MetricGrid>,
    );
    expect(screen.getByLabelText('Distance, 24.6 km, up 2.8 km, This week')).toBeOnTheScreen();
  });

  it('is a button when it opens something, and can show goal progress', async () => {
    const onPress = jest.fn();
    await render(
      <MetricTile
        icon="walk"
        label="Steps"
        value="2,427"
        caption="Goal 8,000"
        progress={0.3}
        onPress={onPress}
        testID="steps"
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Steps, 2,427, Goal 8,000' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('shrinks to label and caption when there is no number yet', async () => {
    await render(
      <MetricTile
        icon="heart"
        label="Resting heart"
        value={METRIC_EMPTY}
        unit="bpm"
        progress={0.5}
        delta={{ direction: 'up', label: 'up 2 bpm' }}
        caption="No data yet"
      />,
    );
    expect(screen.getByLabelText('Resting heart, No data yet')).toBeOnTheScreen();
    expect(screen.queryByText(METRIC_EMPTY)).toBeNull();
    expect(screen.queryByText('up 2 bpm')).toBeNull();
  });
});

describe('TrendDelta', () => {
  it.each(['up', 'down', 'flat'] as const)('writes the %s change in words', async (direction) => {
    await render(<TrendDelta direction={direction} label={`${direction} on last week`} />);
    expect(screen.getByText(`${direction} on last week`)).toBeOnTheScreen();
  });
});

describe('ChartCard', () => {
  it('shows a headline, its chart and footer', async () => {
    await render(
      <ChartCard
        title="Movement"
        value="6,120"
        unit="steps a day"
        delta={{ direction: 'up', label: '12% on last week', isGood: true }}
        caption="Best Sat 11,204"
        footer={<Text>Legend</Text>}
      >
        <Text>Chart</Text>
      </ChartCard>,
    );
    expect(screen.getByRole('header', { name: 'Movement' })).toBeOnTheScreen();
    expect(screen.getByText('Chart')).toBeOnTheScreen();
    expect(screen.getByText('Legend')).toBeOnTheScreen();
    expect(screen.getByText('Best Sat 11,204')).toBeOnTheScreen();
  });

  it('collapses to one line when there is nothing to draw', async () => {
    await render(
      <ChartCard title="Heart" emptyMessage="No readings this week">
        <Text>Chart</Text>
      </ChartCard>,
    );
    expect(screen.getByText('No readings this week')).toBeOnTheScreen();
    expect(screen.queryByText('Chart')).toBeNull();
  });
});

describe('TabBar with a docked workout', () => {
  it('shows the workout row inside the bar and keeps tabs working', async () => {
    const onWorkout = jest.fn();
    const onTrain = jest.fn();
    await render(
      <TabBar
        accessibilityLabel="Main"
        accessory={
          <MiniPlayer
            title="Barbell back squat"
            subtitle="Set 1 of 4"
            timer="1:12"
            statusLabel="Lifting"
            progress={0.25}
            accessibilityLabel="Back to workout"
            onPress={onWorkout}
          />
        }
        items={[
          { key: 'today', label: 'Today', icon: 'today', isActive: true, onPress: jest.fn() },
          { key: 'train', label: 'Train', icon: 'train', isActive: false, onPress: onTrain },
        ]}
      />,
    );
    expect(screen.getByText('Set 1 of 4')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Back to workout' }));
    expect(onWorkout).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByRole('tab', { name: 'Train' }));
    expect(onTrain).toHaveBeenCalledTimes(1);
  });
});
