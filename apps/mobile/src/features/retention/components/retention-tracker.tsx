import { useRetentionTracking } from '../hooks/use-retention-tracking';

/** Mounted once per signed-in user; renders nothing. */
export function RetentionTracker() {
  useRetentionTracking();
  return null;
}
