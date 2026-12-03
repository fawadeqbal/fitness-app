import { fireEvent, render, screen } from '@testing-library/react-native';

import { CoachBubble } from '../patterns/coach-bubble';
import { PlanChangeCard, type PlanChangeStatus } from '../patterns/plan-change-card';

const labels = {
  accept: 'Use this change',
  reject: 'Keep my plan',
  accepted: 'Added to your plan',
  rejected: 'Kept your plan',
  undo: 'Undo',
};

describe('CoachBubble', () => {
  it('reads author, badge and text together', async () => {
    await render(
      <CoachBubble from="coach" authorLabel="Max" badge="Quick tip" text="Drink water" />,
    );
    expect(screen.getByLabelText('Max: Quick tip. Drink water')).toBeOnTheScreen();
  });

  it('renders the person and alert variants', async () => {
    await render(<CoachBubble from="user" authorLabel="You" text="hi" />);
    expect(screen.getByLabelText('You: hi')).toBeOnTheScreen();
    await render(<CoachBubble from="coach" authorLabel="Max" text="See a doctor" isAlert />);
    expect(screen.getByText('See a doctor')).toBeOnTheScreen();
  });
});

describe('PlanChangeCard', () => {
  const setup = async (status: PlanChangeStatus) => {
    const handlers = { onAccept: jest.fn(), onReject: jest.fn(), onUndo: jest.fn() };
    await render(
      <PlanChangeCard
        eyebrow="Suggested plan change"
        title="One set less"
        reason="You said it felt too hard."
        status={status}
        labels={labels}
        {...handlers}
      />,
    );
    return handlers;
  };

  it('offers accept and reject while pending', async () => {
    const { onAccept, onReject } = await setup('pending');
    expect(screen.getByText('You said it felt too hard.')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Use this change' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Keep my plan' }));
    expect(onAccept).toHaveBeenCalled();
    expect(onReject).toHaveBeenCalled();
  });

  it.each([
    ['accepted', 'Added to your plan'],
    ['rejected', 'Kept your plan'],
  ] as const)('shows the %s decision with undo', async (status, text) => {
    const { onUndo } = await setup(status);
    expect(screen.getByText(text)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalled();
  });
});
