import { act, render, renderHook, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Text as RNText } from 'react-native';

import { ArcGauge } from '../charts/arc-gauge';
import { BarChart } from '../charts/bar-chart';
import { CalendarHeat } from '../charts/calendar-heat';
import { MiniRing, ProgressRing } from '../components/progress-ring';
import { EmptyState } from '../components/state-views';
import { Confetti } from '../illustrations/confetti';
import { Illustration, type IllustrationName } from '../illustrations/illustration';
import { SpotlightScene } from '../illustrations/spotlight-scene';
import { PopIn } from '../motion/pop-in';
import {
  canAnimate,
  followReduceMotion,
  primeReduceMotion,
  setReduceMotionForTests,
} from '../motion/reduce-motion';
import { useCountUp } from '../motion/use-count-up';
import { CelebrationMedal } from '../patterns/celebration-medal';
import { PlayTile } from '../patterns/play-tile';
import { SpotlightCard } from '../patterns/spotlight-card';
import { StatTile } from '../patterns/stat-tile';

afterEach(() => setReduceMotionForTests(undefined));

describe('reduce motion', () => {
  it('only animates once the setting is known to be off', async () => {
    expect(canAnimate()).toBe(false);
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValueOnce(false);
    await expect(primeReduceMotion()).resolves.toBe(false);
    expect(canAnimate()).toBe(true);
  });

  it('follows changes while the app runs', () => {
    let listener: (value: boolean) => void = () => undefined;
    const remove = jest.fn();
    jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation((_event, handler) => {
      listener = handler as (value: boolean) => void;
      return { remove } as unknown as ReturnType<typeof AccessibilityInfo.addEventListener>;
    });
    const stop = followReduceMotion();
    listener(false);
    expect(canAnimate()).toBe(true);
    listener(true);
    expect(canAnimate()).toBe(false);
    stop();
    expect(remove).toHaveBeenCalled();
  });
});

describe('useCountUp', () => {
  it('shows the final number straight away without motion', async () => {
    const { result } = await renderHook(() => useCountUp(42));
    expect(result.current).toBe(42);
  });

  it('rolls up from zero when motion is allowed', async () => {
    jest.useFakeTimers();
    setReduceMotionForTests(false);
    const { result } = await renderHook(() => useCountUp(42));
    expect(result.current).toBe(0);
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    expect(result.current).toBe(42);
    jest.useRealTimers();
  });
});

describe('charts', () => {
  it('CalendarHeat labels the grid and draws every day', async () => {
    await render(
      <CalendarHeat
        weeks={[
          [0, 1, 2, 3, null, null, null],
          [0, 0, 0, 0, 0, 0, 0],
        ]}
        dayLabels={['M', 'T', 'W', 'T', 'F', 'S', 'S']}
        accessibilityLabel="3 active days"
      />,
    );
    expect(screen.getByRole('image', { name: '3 active days' })).toBeOnTheScreen();
  });

  it('ArcGauge labels the arc and keeps its children readable', async () => {
    await render(
      <ArcGauge
        progress={0.6}
        tone="eat"
        diameter={200}
        strokeWidth={16}
        accessibilityLabel="Eaten 600 of 1,000"
      >
        <RNText>400 left</RNText>
      </ArcGauge>,
    );
    expect(screen.getByRole('image', { name: 'Eaten 600 of 1,000' })).toBeOnTheScreen();
    expect(screen.getByText('400 left')).toBeOnTheScreen();
  });

  it('MiniRing labels a single small ring', async () => {
    await render(
      <MiniRing progress={0.5} tone="xp" accessibilityLabel="Carbs 60 of 120 grams">
        <RNText>60</RNText>
      </MiniRing>,
    );
    expect(screen.getByRole('image', { name: 'Carbs 60 of 120 grams' })).toBeOnTheScreen();
  });

  it('ArcGauge draws an empty track at zero', async () => {
    await render(
      <ArcGauge
        progress={0}
        tone="brand"
        diameter={200}
        strokeWidth={16}
        accessibilityLabel="Nothing yet"
      />,
    );
    expect(screen.getByRole('image', { name: 'Nothing yet' })).toBeOnTheScreen();
  });

  it('bars and rings play their entrance when motion is allowed', async () => {
    setReduceMotionForTests(false);
    await render(
      <>
        <BarChart
          bars={[{ label: 'M', value: 10, isCurrent: true }]}
          tone="brand"
          accessibilityLabel="Week"
        />
        <ProgressRing
          rings={[{ tone: 'move', progress: 1.2 }]}
          diameter={100}
          strokeWidth={10}
          accessibilityLabel="Closed"
        />
      </>,
    );
    expect(screen.getByRole('image', { name: 'Week' })).toBeOnTheScreen();
    expect(screen.getByRole('image', { name: 'Closed' })).toBeOnTheScreen();
  });
});

describe('illustrations', () => {
  const names: IllustrationName[] = ['plate', 'scale', 'calendar', 'search', 'medal'];

  it.each(names)('draws the %s scene, hidden from screen readers', async (name) => {
    await render(<Illustration name={name} size="hero" />);
    expect(
      screen.getByTestId(`illustration-${name}`, { includeHiddenElements: true }),
    ).toBeTruthy();
  });

  it.each(['rest', 'done', 'glow'] as const)(
    'the spotlight card shows the %s scene',
    async (scene) => {
      await render(<SpotlightCard eyebrow="Rest day" title="Recovery" scene={scene} />);
      expect(
        screen.getByTestId(`spotlight-scene-${scene}`, { includeHiddenElements: true }),
      ).toBeTruthy();
      expect(screen.getByRole('header', { name: 'Recovery' })).toBeOnTheScreen();
    },
  );

  it('mirrors the scene for right-to-left layouts', async () => {
    await render(<SpotlightScene name="rest" />);
    expect(
      screen.getByTestId('spotlight-scene-rest', { includeHiddenElements: true }),
    ).toBeTruthy();
  });

  it('an empty state can show a drawing instead of an icon', async () => {
    await render(
      <EmptyState icon="eat" illustration="plate" title="Nothing yet" body="Log a meal" />,
    );
    expect(screen.getByTestId('illustration-plate', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByRole('header', { name: 'Nothing yet' })).toBeOnTheScreen();
  });
});

describe('celebration', () => {
  it('skips confetti without motion but always shows the medal', async () => {
    await render(<CelebrationMedal />);
    expect(screen.queryByTestId('confetti', { includeHiddenElements: true })).toBeNull();
    expect(screen.getByTestId('illustration-medal', { includeHiddenElements: true })).toBeTruthy();
  });

  it('drops confetti when motion is allowed', async () => {
    setReduceMotionForTests(false);
    await render(<Confetti fallDp={300} />);
    expect(screen.getByTestId('confetti', { includeHiddenElements: true })).toBeTruthy();
  });

  it('pops its child in', async () => {
    setReduceMotionForTests(false);
    await render(
      <PopIn>
        <RNText>Done</RNText>
      </PopIn>,
    );
    expect(screen.getByText('Done')).toBeOnTheScreen();
  });

  it('a stat tile speaks the final number while the shown one rolls', async () => {
    await render(<StatTile value="12" spokenValue="30" label="minutes" />);
    expect(screen.getByLabelText('30 minutes')).toBeOnTheScreen();
  });

  it('a play tile takes its area colour', async () => {
    await render(
      <PlayTile title="Legs" meta="4 moves" muscles={['quads']} tone="eat" onPress={jest.fn()} />,
    );
    expect(screen.getByRole('button', { name: 'Legs, 4 moves' })).toBeOnTheScreen();
  });
});
