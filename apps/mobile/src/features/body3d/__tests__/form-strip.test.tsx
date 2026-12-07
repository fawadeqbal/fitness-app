import { act, fireEvent, renderHook, screen } from '@testing-library/react-native';

import { renderWithApp } from '@/test-utils/render';

import { FormStrip } from '../components/form-strip';
import { useFormChoice } from '../hooks/use-form-choice';

describe('good form against common mistakes', () => {
  it('offers good form and each mistake, and says which one the body is doing', async () => {
    const onChange = jest.fn();
    await renderWithApp(
      <FormStrip mistakes={['valgus', 'round']} value="round" onChange={onChange} />,
    );
    expect(screen.getByText('Showing a common mistake: Back rounds')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Back rounds' })).toBeSelected();
    await fireEvent.press(screen.getByRole('button', { name: 'Knees cave in' }));
    expect(onChange).toHaveBeenLastCalledWith('valgus');
    await fireEvent.press(screen.getByRole('button', { name: 'Good form' }));
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('keeps a choice to the move it was made for', async () => {
    const { result, rerender } = await renderHook<
      ReturnType<typeof useFormChoice>,
      { motionId: string | null }
    >(({ motionId }) => useFormChoice(motionId), { initialProps: { motionId: 'plank' } });
    expect(result.current.mistakes).toEqual([]);
    await act(() => result.current.onClip({ mistakes: ['sag', 'pike'] }));
    await act(() => result.current.choose('sag'));
    expect(result.current.mistake).toBe('sag');
    // Another move: its own list arrives, and it starts in good form.
    await rerender({ motionId: 'push-up' });
    expect(result.current.mistakes).toEqual([]);
    await act(() => result.current.onClip({ mistakes: ['sag', 'head'] }));
    expect(result.current.mistake).toBeNull();
    await act(() => result.current.choose('pike'));
    expect(result.current.mistake).toBeNull();
  });
});
