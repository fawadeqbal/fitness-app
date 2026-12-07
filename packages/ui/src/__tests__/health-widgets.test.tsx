import { fireEvent, render, screen } from '@testing-library/react-native';

import { Sparkline } from '../charts/sparkline';
import { ListRow } from '../components/list-row';
import { NumberBadge } from '../components/number-badge';
import { ActivityRings } from '../components/progress-ring';
import { CardHeader } from '../data/card-header';
import { MetricTile } from '../data/metric-tile';
import { WaterCups } from '../data/water-cups';
import { FIT_MIN_SCALE, Text } from '../primitives/text';

describe('Sparkline', () => {
  it('draws bars or a line, hidden from screen readers', async () => {
    await render(<Sparkline values={[3, null, 5, 8]} testID="bars" />);
    expect(screen.getByTestId('bars', { includeHiddenElements: true })).toBeOnTheScreen();
    await render(<Sparkline values={[81.4, 81.2, 81]} kind="line" testID="line" />);
    expect(screen.getByTestId('line', { includeHiddenElements: true })).toBeOnTheScreen();
  });

  it('draws nothing without data', async () => {
    await render(<Sparkline values={[null, 0]} testID="empty" />);
    expect(screen.queryByTestId('empty', { includeHiddenElements: true })).toBeNull();
  });
});

describe('ActivityRings', () => {
  it('names its numbers for screen readers at both sizes', async () => {
    await render(
      <>
        <ActivityRings move={1.4} exercise={0.6} steps={1.42} accessibilityLabel="Move 699" />
        <ActivityRings move={0} exercise={0} steps={0} size="sm" accessibilityLabel="Monday" />
      </>,
    );
    expect(screen.getByLabelText('Move 699')).toBeOnTheScreen();
    expect(screen.getByLabelText('Monday')).toBeOnTheScreen();
  });
});

describe('MetricTile', () => {
  it('reads the time stamp after the caption and opens when tapped', async () => {
    const onPress = jest.fn();
    await render(
      <MetricTile
        icon="walk"
        label="Steps"
        value="11,387"
        caption="Goal 8,000"
        stamp="7:39 PM"
        chart={<Sparkline values={[1, 2]} />}
        onPress={onPress}
      />,
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Steps, 11,387, Goal 8,000, 7:39 PM' }),
    );
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('CardHeader and WaterCups', () => {
  it('reads the label as a heading with its stamp beside it', async () => {
    await render(
      <>
        <CardHeader icon="drink" tone="drink" label="Water" stamp="750 / 2,750 ml" hasChevron />
        <WaterCups filled={3} total={11} />
      </>,
    );
    expect(screen.getByRole('header', { name: 'Water' })).toBeOnTheScreen();
    expect(screen.getByText('750 / 2,750 ml')).toBeOnTheScreen();
  });
});

describe('ListRow in a grouped list', () => {
  it('keeps its name and value for screen readers with a solid icon square', async () => {
    await render(
      <ListRow isFlat icon="heart" iconBadge="danger" title="Health Connect" value="Connected" />,
    );
    expect(screen.getByLabelText('Health Connect, Connected')).toBeOnTheScreen();
  });

  it('shows a step number at the start without reading it twice', async () => {
    await render(
      <ListRow
        isFlat
        leading={<NumberBadge value={2} />}
        title="Overhead press"
        onPress={() => {}}
      />,
    );
    expect(screen.getByRole('button', { name: 'Overhead press' })).toBeOnTheScreen();
    expect(screen.getByText('2', { includeHiddenElements: true })).toBeOnTheScreen();
  });
});

describe('Fitting text on small screens', () => {
  it('shrinks a fitted number to one line instead of cutting it off', async () => {
    await render(
      <Text variant="numericM" isFit>
        11,387
      </Text>,
    );
    const number = screen.getByText('11,387');
    expect(number.props.numberOfLines).toBe(1);
    expect(number.props.adjustsFontSizeToFit).toBe(true);
    expect(number.props.minimumFontScale).toBe(FIT_MIN_SCALE);
  });

  it('lets a metric label wrap to two lines with its stamp under it', async () => {
    await render(
      <MetricTile icon="train" label="Weight moved" value="0" unit="kg" stamp="This week" />,
    );
    expect(screen.getByText('Weight moved').props.numberOfLines).toBe(2);
    expect(screen.getByText('This week')).toBeOnTheScreen();
  });
});
