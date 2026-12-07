import { checkRetention } from '../analytics/retention';

describe('day 1, 7 and 30 retention', () => {
  it('starts the clock on the first open and reports the open', () => {
    const { state, events } = checkRetention(null, '2026-12-07');
    expect(state).toEqual({
      firstOpenedOn: '2026-12-07',
      lastOpenedOn: '2026-12-07',
      reportedDays: [],
    });
    expect(events).toEqual([{ name: 'app_opened', properties: { days_since_first_open: 0 } }]);
  });

  it('reports each day once', () => {
    const first = checkRetention(null, '2026-12-07');
    expect(checkRetention(first.state, '2026-12-07').events).toEqual([]);
  });

  it('marks day 1, day 7 and day 30 when the person comes back on that day', () => {
    let state = checkRetention(null, '2026-12-01').state;
    const day = (iso: string) => {
      const result = checkRetention(state, iso);
      state = result.state;
      return result.events.filter((event) => event.name === 'retention_day_reached');
    };
    expect(day('2026-12-02')).toEqual([{ name: 'retention_day_reached', properties: { day: 1 } }]);
    expect(day('2026-12-05')).toEqual([]);
    expect(day('2026-12-08')).toEqual([{ name: 'retention_day_reached', properties: { day: 7 } }]);
    expect(day('2026-12-31')).toEqual([{ name: 'retention_day_reached', properties: { day: 30 } }]);
    expect(state.reportedDays).toEqual([1, 7, 30]);
  });

  it('does not report a milestone for a day the person did not open the app', () => {
    const start = checkRetention(null, '2026-12-01').state;
    const { events } = checkRetention(start, '2026-12-09');
    expect(events).toEqual([{ name: 'app_opened', properties: { days_since_first_open: 8 } }]);
  });
});
