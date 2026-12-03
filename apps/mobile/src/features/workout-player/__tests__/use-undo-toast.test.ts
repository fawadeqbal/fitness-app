import { act, renderHook } from '@testing-library/react-native';

import { UNDO_WINDOW_MS, useUndoToast } from '../hooks/use-undo-toast';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('useUndoToast', () => {
  it('shows for 5 seconds, then hides', async () => {
    const { result } = await renderHook(() => useUndoToast());
    await act(async () => result.current.show({ message: 'Set saved', onUndo: jest.fn() }));
    expect(result.current.toast?.message).toBe('Set saved');
    await act(async () => {
      jest.advanceTimersByTime(UNDO_WINDOW_MS);
    });
    expect(result.current.toast).toBeNull();
  });

  it('a new toast replaces the old one and restarts the window', async () => {
    const { result } = await renderHook(() => useUndoToast());
    await act(async () => result.current.show({ message: 'first', onUndo: jest.fn() }));
    await act(async () => {
      jest.advanceTimersByTime(UNDO_WINDOW_MS - 1);
    });
    await act(async () => result.current.show({ message: 'second', onUndo: jest.fn() }));
    await act(async () => {
      jest.advanceTimersByTime(UNDO_WINDOW_MS - 1);
    });
    expect(result.current.toast?.message).toBe('second');
    await act(async () => result.current.clear());
    expect(result.current.toast).toBeNull();
  });
});
