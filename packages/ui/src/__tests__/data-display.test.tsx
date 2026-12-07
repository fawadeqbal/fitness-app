import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { BodyMap, HeatLegend } from '../body/body-map';
import { BarChart } from '../charts/bar-chart';
import { LineChart } from '../charts/line-chart';
import { Chip, ChipGroup } from '../components/chip';
import { ListRow } from '../components/list-row';
import { ProgressBar } from '../components/progress-bar';
import { SectionHeader } from '../components/section-header';
import { SwitchRow } from '../components/switch-row';
import { Text } from '../primitives/text';
import { BadgeTile } from '../patterns/badge-tile';

const layout = { nativeEvent: { layout: { width: 300, height: 180, x: 0, y: 0 } } };

describe('chips', () => {
  const options = [
    { value: 'none', label: 'No equipment', icon: 'body' },
    { value: 'gym', label: 'Gym' },
  ] as const;

  it('shows selection as state and clears when pressed again', async () => {
    const onChange = jest.fn();
    await render(
      <ChipGroup label="Equipment" options={options} value="gym" onChange={onChange} isClearable />,
    );
    const gym = screen.getByRole('button', { name: 'Gym' });
    expect(gym).toBeSelected();
    await fireEvent.press(gym);
    expect(onChange).toHaveBeenLastCalledWith(undefined);
    await fireEvent.press(screen.getByRole('button', { name: 'No equipment' }));
    expect(onChange).toHaveBeenLastCalledWith('none');
  });

  it('keeps a required choice and can scroll sideways', async () => {
    const onChange = jest.fn();
    await render(
      <ChipGroup label="Meal" options={options} value="gym" onChange={onChange} isScrollable />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Gym' }));
    expect(onChange).toHaveBeenLastCalledWith('gym');
  });

  it('works on its own', async () => {
    const onPress = jest.fn();
    await render(<Chip label="Lunch" isSelected={false} onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Lunch' }));
    expect(onPress).toHaveBeenCalled();
  });
});

describe('ListRow', () => {
  it('reads as one line and is a button when pressable', async () => {
    const onPress = jest.fn();
    await render(
      <ListRow
        title="Biryani"
        subtitle="280 g"
        value="462 kcal"
        icon="eat"
        onPress={onPress}
        trailing={<Text>x</Text>}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Biryani, 280 g, 462 kcal' }));
    expect(onPress).toHaveBeenCalled();
  });

  it('is static without onPress', async () => {
    await render(<ListRow title="Plank" />);
    expect(screen.getByLabelText('Plank')).toBeOnTheScreen();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('shows its icon in a tinted badge for settings lists, still one labelled button', async () => {
    await render(
      <ListRow
        title="Coach style"
        value="Calm"
        icon="coach"
        iconBadge="brand"
        onPress={jest.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: 'Coach style, Calm' })).toBeOnTheScreen();
  });
});

describe('progress and headers', () => {
  it.each(['brand', 'success', 'eat'] as const)(
    'ProgressBar (%s) exposes its value',
    async (tone) => {
      await render(
        <ProgressBar progress={1.4} tone={tone} accessibilityLabel="Protein 140 of 100 g" />,
      );
      expect(
        screen.getByRole('progressbar', { name: 'Protein 140 of 100 g' }),
      ).toHaveAccessibilityValue({ now: 100 });
    },
  );

  it('SectionHeader shows title, meta and action', async () => {
    const onPress = jest.fn();
    await render(
      <SectionHeader title="Badges" meta="3 of 10" action={{ label: 'See all', onPress }} />,
    );
    expect(screen.getByRole('header', { name: 'Badges' })).toBeOnTheScreen();
    expect(screen.getByText('3 of 10')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'See all' }));
    expect(onPress).toHaveBeenCalled();
  });

  it('BadgeTile says locked in words', async () => {
    await render(
      <BadgeTile
        icon="trophy"
        name="New record"
        isEarned={false}
        detail="0 of 1"
        lockedLabel="Locked"
      />,
    );
    expect(screen.getByLabelText('New record, Locked, 0 of 1')).toBeOnTheScreen();
    await render(
      <BadgeTile icon="trophy" name="First step" isEarned detail="Done" lockedLabel="Locked" />,
    );
    expect(screen.getByLabelText('First step, Done')).toBeOnTheScreen();
  });
});

describe('charts', () => {
  it('LineChart draws once laid out and labels its range', async () => {
    const points = [
      { x: 1, y: 80 },
      { x: 2, y: 79 },
    ];
    const formatY = jest.fn((v: number) => `${v} kg`);
    await render(
      <LineChart
        points={points}
        trend={points}
        tone="drink"
        formatY={formatY}
        accessibilityLabel="Weight, down 1 kg"
      />,
    );
    expect(screen.getByRole('image', { name: 'Weight, down 1 kg' })).toBeOnTheScreen();
    const hidden = { includeHiddenElements: true };
    await fireEvent(screen.getByTestId('line-chart-plot', hidden), 'layout', layout);
    // Tick labels are drawn in SVG (hidden from screen readers): the range is in the label above.
    expect(formatY).toHaveBeenCalledWith(80);
    expect(formatY).toHaveBeenCalledWith(79);
  });

  it.each(['brand', 'success'] as const)(
    'LineChart handles one point or none (%s)',
    async (tone) => {
      await render(
        <LineChart
          points={[{ x: 1, y: 80 }]}
          tone={tone}
          size="sm"
          formatY={String}
          accessibilityLabel="One"
        />,
      );
      await render(<LineChart points={[]} formatY={String} accessibilityLabel="None" />);
      expect(screen.getByRole('image', { name: 'None' })).toBeOnTheScreen();
    },
  );

  it.each(['move', 'brand', 'success'] as const)(
    'BarChart (%s) shows labels and a goal',
    async (tone) => {
      await render(
        <BarChart
          tone={tone}
          goal={30}
          bars={[
            { label: 'Mon', value: 40 },
            { label: 'Tue', value: 0, isCurrent: true },
          ]}
          accessibilityLabel="Active minutes this week"
        />,
      );
      expect(screen.getByText('Mon', { includeHiddenElements: true })).toBeTruthy();
      await render(<BarChart bars={[{ label: 'Wed', value: 5 }]} accessibilityLabel="No goal" />);
      expect(screen.getByRole('image', { name: 'No goal' })).toBeOnTheScreen();
    },
  );

  // Android resolves a percentage height under an auto-height row against the scroll view:
  // the day labels dropped far below the bars and the card filled the screen.
  it('sizes the day label columns without a percentage height', async () => {
    await render(
      <BarChart bars={[{ label: 'Mon', value: 40 }]} accessibilityLabel="Active minutes" />,
    );
    const column = screen.getByText('Mon', { includeHiddenElements: true }).parent;
    expect(StyleSheet.flatten(column?.props.style)).not.toHaveProperty('height');
  });

  it('labels the current bar and the goal line when given labels', async () => {
    await render(
      <BarChart
        goal={30}
        goalLabel="Goal 30 min"
        bars={[
          { label: 'Mon', value: 40 },
          { label: 'Tue', value: 12, isCurrent: true, valueLabel: '12' },
        ]}
        accessibilityLabel="Active minutes this week"
      />,
    );
    expect(screen.getByText('12', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByText('Goal 30 min', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByRole('image', { name: 'Active minutes this week' })).toBeOnTheScreen();
  });
});

describe('BodyMap', () => {
  it('is an image in heat and highlight modes', async () => {
    await render(
      <BodyMap
        side="front"
        mode={{ kind: 'heat', levels: { chest: 3 } }}
        accessibilityLabel="Front view"
      />,
    );
    expect(screen.getByRole('image', { name: 'Front view' })).toBeOnTheScreen();
    await render(
      <BodyMap
        side="back"
        size="sm"
        mode={{ kind: 'highlight', primary: ['glutes'], secondary: ['hamstrings'] }}
        accessibilityLabel="Back view"
      />,
    );
    expect(screen.getByLabelText('Back view')).toBeOnTheScreen();
  });

  it('reports taps on a muscle in select mode', async () => {
    const onSelect = jest.fn();
    await render(
      <BodyMap
        side="front"
        mode={{ kind: 'select', selected: 'chest' }}
        onSelect={onSelect}
        accessibilityLabel="Pick a muscle"
      />,
    );
    await fireEvent.press(screen.getByTestId('muscle-abs'));
    expect(onSelect).toHaveBeenCalledWith('abs');
  });

  it('legend names every level in words', async () => {
    await render(<HeatLegend labels={['Not yet', 'Light', 'Solid', 'Hard', 'Max']} />);
    expect(screen.getByText('Max')).toBeOnTheScreen();
  });
});

describe('SwitchRow', () => {
  it('is a labelled switch that reports changes', async () => {
    const onChange = jest.fn();
    await render(
      <SwitchRow label="Water reminder" description="11:00" value={false} onChange={onChange} />,
    );
    const toggle = screen.getByRole('switch', { name: 'Water reminder' });
    await fireEvent.press(toggle);
    expect(onChange).toHaveBeenCalledWith(true);
    await render(<SwitchRow label="Off row" value isDisabled onChange={onChange} />);
    expect(screen.getByRole('switch', { name: 'Off row' })).toBeDisabled();
  });

  it('sits in a grouped list as an inset row', async () => {
    await render(<SwitchRow label="Log meals" value variant="grouped" onChange={jest.fn()} />);
    expect(screen.getByRole('switch', { name: 'Log meals' })).toBeChecked();
  });
});
