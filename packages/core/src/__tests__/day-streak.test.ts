import type { Weekday } from '../onboarding/profile';
import { dayStreak } from '../workout/day-streak';

// 2026-11-30 is a Monday. Plan: Monday, Wednesday, Friday.
const MON_WED_FRI: Weekday[] = [0, 2, 4];

describe('training-day streak that forgives one missed day', () => {
  it('is zero with no workouts', () => {
    expect(dayStreak({ trainedDates: [], trainingDays: MON_WED_FRI, today: '2026-12-02' })).toEqual(
      { days: 0, forgivenMissOn: null, isTrainedToday: false },
    );
  });

  it('counts trained days and skips rest days', () => {
    const streak = dayStreak({
      trainedDates: ['2026-11-27', '2026-11-30', '2026-12-02'],
      trainingDays: MON_WED_FRI,
      today: '2026-12-02',
    });
    expect(streak).toEqual({ days: 3, forgivenMissOn: null, isTrainedToday: true });
  });

  it('does not treat today as missed before the day is over', () => {
    const streak = dayStreak({
      trainedDates: ['2026-11-27', '2026-11-30'],
      trainingDays: MON_WED_FRI,
      today: '2026-12-02',
    });
    expect(streak.days).toBe(2);
    expect(streak.forgivenMissOn).toBeNull();
  });

  it('forgives a single missed planned day and says which one', () => {
    const streak = dayStreak({
      // Wednesday 2026-12-02 is missed.
      trainedDates: ['2026-11-27', '2026-11-30', '2026-12-04'],
      trainingDays: MON_WED_FRI,
      today: '2026-12-05',
    });
    expect(streak).toEqual({ days: 3, forgivenMissOn: '2026-12-02', isTrainedToday: false });
  });

  it('ends the streak at a second miss within a week', () => {
    const streak = dayStreak({
      // Friday 2026-11-27 and Monday 2026-11-30 both missed.
      trainedDates: ['2026-11-25', '2026-12-02'],
      trainingDays: MON_WED_FRI,
      today: '2026-12-02',
    });
    expect(streak.days).toBe(1);
    expect(streak.forgivenMissOn).toBe('2026-11-30');
  });

  it('forgives misses that are more than a week apart', () => {
    const streak = dayStreak({
      // Misses: Monday 2026-11-16 and Wednesday 2026-11-25.
      trainedDates: [
        '2026-11-13',
        '2026-11-18',
        '2026-11-20',
        '2026-11-23',
        '2026-11-27',
        '2026-11-30',
      ],
      trainingDays: MON_WED_FRI,
      today: '2026-11-30',
    });
    expect(streak.days).toBe(6);
    // The last miss was five days ago: still inside the window.
    expect(streak.forgivenMissOn).toBe('2026-11-25');
  });

  it('stops warning once the forgiven miss is a week old', () => {
    const streak = dayStreak({
      trainedDates: ['2026-11-20', '2026-11-27', '2026-11-30', '2026-12-02', '2026-12-04'],
      trainingDays: MON_WED_FRI,
      today: '2026-12-07',
    });
    // 2026-11-23 and 2026-11-25 missed: the streak starts on 2026-11-27.
    expect(streak.days).toBe(4);
    expect(streak.forgivenMissOn).toBeNull();
  });

  it('counts unplanned days and duplicates once', () => {
    const streak = dayStreak({
      trainedDates: ['2026-12-05', '2026-12-05', '2026-12-06'],
      trainingDays: MON_WED_FRI,
      today: '2026-12-06',
    });
    expect(streak.days).toBe(2);
    // Friday 2026-12-04 was missed before the streak's first day, and is still forgiven.
    expect(streak.forgivenMissOn).toBe('2026-12-04');
  });
});
