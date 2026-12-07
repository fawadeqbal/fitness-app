import { checkRetention } from '@fitness/core';
import { useEffect } from 'react';

import { now } from '@/lib/clock';
import { localIsoDate } from '@/lib/day';
import { reportError } from '@/lib/report-error';
import { useRepositories } from '@/providers/repositories';

/**
 * Once per local day the app is opened: sends `app_opened`, and `retention_day_reached` on
 * day 1, 7 and 30 after the first open. The state is saved before sending, so a retry or a
 * second launch the same day never double counts.
 */
export function useRetentionTracking(today: string = localIsoDate(now())) {
  const { retention, analytics } = useRepositories();
  // Sending analytics is a side effect, not derived data.
  useEffect(() => {
    const { state, events } = checkRetention(retention.get(), today);
    if (events.length === 0) return;
    retention.save(state);
    for (const event of events) analytics.capture(event).catch(reportError);
  }, [retention, analytics, today]);
}
