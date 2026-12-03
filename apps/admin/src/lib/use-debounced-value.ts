import { useEffect, useState } from 'react';

const DEFAULT_DELAY_MS = 300;

/** The value after it has stopped changing for `delayMs`. Used to avoid a query per keystroke. */
export function useDebouncedValue<T>(value: T, delayMs = DEFAULT_DELAY_MS): T {
  const [debounced, setDebounced] = useState(value);
  // A timer is an external side effect; the debounced value cannot be computed during render.
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}
