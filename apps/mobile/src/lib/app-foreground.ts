import { AppState } from 'react-native';

/** Calls back each time the app comes back to the front, e.g. after paying in the browser. */
export function onAppForeground(listener: () => void): () => void {
  let wasActive = AppState.currentState === 'active';
  const subscription = AppState.addEventListener('change', (next) => {
    const isActive = next === 'active';
    if (isActive && !wasActive) listener();
    wasActive = isActive;
  });
  return () => subscription.remove();
}
