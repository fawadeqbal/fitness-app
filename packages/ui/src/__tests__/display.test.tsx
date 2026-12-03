import { fireEvent, render, screen } from '@testing-library/react-native';

import { Card } from '../components/card';
import { ProgressRing } from '../components/progress-ring';
import { Screen } from '../components/screen';
import { EmptyState, ErrorState, Skeleton } from '../components/state-views';
import { Toast } from '../components/toast';
import { Icon } from '../primitives/icon';
import { Stack } from '../primitives/stack';
import { Text } from '../primitives/text';
import { SetProgress } from '../patterns/set-progress';
import { StatTile } from '../patterns/stat-tile';

describe('Text and layout', () => {
  it.each(['primary', 'brand', 'danger', 'success', 'move'] as const)(
    'renders tone %s',
    async (tone) => {
      await render(
        <Text tone={tone} variant="numericL" align="center">
          42
        </Text>,
      );
      expect(screen.getByText('42')).toBeOnTheScreen();
    },
  );

  it('caps font scaling per variant', async () => {
    await render(<Text variant="numericXL">90</Text>);
    expect(screen.getByText('90').props.maxFontSizeMultiplier).toBe(1.25);
  });

  it('lays out children with token spacing', async () => {
    await render(
      <Stack direction="row" gap="md" padding="lg" align="center" justify="between" grow wrap>
        <Text>child</Text>
      </Stack>,
    );
    expect(screen.getByText('child')).toBeOnTheScreen();
  });
});

describe('Icon', () => {
  it('is hidden from screen readers unless labelled', async () => {
    await render(
      <>
        <Icon name="trophy" tone="xp" accessibilityLabel="Personal record" />
        <Icon name="drink" tone="drink" />
        <Icon name="eat" tone="secondary" />
        <Icon name="warning" tone="danger" />
        <Icon name="check" tone="brand" />
      </>,
    );
    expect(screen.getByLabelText('Personal record')).toBeOnTheScreen();
  });
});

describe('Card', () => {
  it.each(['elevated', 'outlined', 'move', 'eat', 'drink', 'brand'] as const)(
    'renders the %s variant',
    async (variant) => {
      await render(
        <Card variant={variant} accessibilityLabel={`${variant} card`}>
          <Text>body</Text>
        </Card>,
      );
      expect(screen.getByLabelText(`${variant} card`)).toBeOnTheScreen();
    },
  );
});

describe('ProgressRing', () => {
  it('is an image whose label carries the numbers', async () => {
    await render(
      <ProgressRing
        diameter={128}
        strokeWidth={12}
        accessibilityLabel="Move 18 of 30 minutes"
        rings={[
          { progress: 0.6, tone: 'move' },
          { progress: 1.4, tone: 'eat' },
          { progress: -1, tone: 'drink' },
          { progress: 0.2, tone: 'brand' },
          { progress: 0.2, tone: 'success' },
        ]}
      >
        <Text>18</Text>
      </ProgressRing>,
    );
    expect(screen.getByRole('image', { name: 'Move 18 of 30 minutes' })).toBeOnTheScreen();
  });
});

describe('state views', () => {
  it('empty state leads to one action', async () => {
    const onPress = jest.fn();
    await render(
      <EmptyState
        icon="train"
        title="No workouts yet"
        body="Your first one is a tap away."
        action={{ label: 'Start', onPress }}
      />,
    );
    expect(screen.getByRole('header', { name: 'No workouts yet' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Start' }));
    expect(onPress).toHaveBeenCalled();
  });

  it('empty state may be a placeholder without an action', async () => {
    await render(<EmptyState icon="coach" title="Coming soon" body="Soon." />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('error state always offers retry', async () => {
    const onRetry = jest.fn();
    await render(
      <ErrorState
        message="We couldn't load today's plan."
        retryLabel="Try again"
        onRetry={onRetry}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('skeleton announces it is loading', async () => {
    await render(<Skeleton accessibilityLabel="Loading" lines={2} />);
    expect(screen.getByRole('progressbar', { name: 'Loading' })).toBeBusy();
  });
});

describe('Toast', () => {
  it('shows a message with an Undo action', async () => {
    const onUndo = jest.fn();
    await render(
      <Toast message="Set saved" icon="check" action={{ label: 'Undo', onPress: onUndo }} />,
    );
    expect(screen.getByText('Set saved')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalled();
  });

  it('works without icon or action', async () => {
    await render(<Toast message="Saved" />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('patterns', () => {
  it('SetProgress exposes progress values', async () => {
    await render(<SetProgress done={4} total={13} accessibilityLabel="4 of 13 sets done" />);
    expect(screen.getByRole('progressbar', { name: '4 of 13 sets done' })).toHaveAccessibilityValue(
      { min: 0, max: 13, now: 4 },
    );
  });

  it('StatTile reads value and label together', async () => {
    await render(<StatTile value="31" label="Minutes" />);
    expect(screen.getByLabelText('31 Minutes')).toBeOnTheScreen();
  });

  it('Screen renders scrollable and fixed layouts with a footer', async () => {
    const { rerender } = await render(
      <Screen footer={<Text>footer</Text>}>
        <Text>content</Text>
      </Screen>,
    );
    expect(screen.getByText('footer')).toBeOnTheScreen();
    await rerender(
      <Screen isScrollable={false}>
        <Text>fixed</Text>
      </Screen>,
    );
    expect(screen.getByText('fixed')).toBeOnTheScreen();
  });
});
