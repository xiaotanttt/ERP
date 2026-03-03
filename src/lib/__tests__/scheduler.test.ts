import { describe, it, expect } from 'vitest';
import {
  generateSchedule,
  getScheduleForDate,
  hasRestBetween,
} from '../scheduler';

describe('generateSchedule', () => {
  const dayOrder = [1, 2, 3]; // pull, squat, push IDs
  const restDays = 1;

  it('generates correct cycle pattern (train 3, rest 1)', () => {
    const schedule = generateSchedule('2026-03-02', dayOrder, restDays, 8);

    // Day 0: pull, Day 1: squat, Day 2: push, Day 3: rest
    // Day 4: pull, Day 5: squat, Day 6: push, Day 7: rest
    expect(schedule[0]).toMatchObject({ trainingDayId: 1, isRest: false });
    expect(schedule[1]).toMatchObject({ trainingDayId: 2, isRest: false });
    expect(schedule[2]).toMatchObject({ trainingDayId: 3, isRest: false });
    expect(schedule[3]).toMatchObject({ trainingDayId: null, isRest: true });
    expect(schedule[4]).toMatchObject({ trainingDayId: 1, isRest: false });
    expect(schedule[5]).toMatchObject({ trainingDayId: 2, isRest: false });
    expect(schedule[6]).toMatchObject({ trainingDayId: 3, isRest: false });
    expect(schedule[7]).toMatchObject({ trainingDayId: null, isRest: true });
  });

  it('generates correct dates', () => {
    const schedule = generateSchedule('2026-03-02', dayOrder, restDays, 4);
    expect(schedule[0].date).toBe('2026-03-02');
    expect(schedule[1].date).toBe('2026-03-03');
    expect(schedule[2].date).toBe('2026-03-04');
    expect(schedule[3].date).toBe('2026-03-05');
  });

  it('calculates week numbers correctly', () => {
    const schedule = generateSchedule('2026-03-02', dayOrder, restDays, 14);
    // Days 0-6 → week 1, Days 7-13 → week 2
    expect(schedule[0].weekNum).toBe(1);
    expect(schedule[6].weekNum).toBe(1);
    expect(schedule[7].weekNum).toBe(2);
    expect(schedule[13].weekNum).toBe(2);
  });

  it('handles 2 rest days per cycle', () => {
    const schedule = generateSchedule('2026-01-01', dayOrder, 2, 10);
    // cycle = 3 train + 2 rest = 5
    expect(schedule[0].isRest).toBe(false);
    expect(schedule[1].isRest).toBe(false);
    expect(schedule[2].isRest).toBe(false);
    expect(schedule[3].isRest).toBe(true);
    expect(schedule[4].isRest).toBe(true);
    expect(schedule[5].isRest).toBe(false); // new cycle
  });

  it('handles 0 rest days (train every day)', () => {
    const schedule = generateSchedule('2026-01-01', dayOrder, 0, 6);
    // all training, cycling through day order
    expect(schedule.every((d) => !d.isRest)).toBe(true);
    expect(schedule[0].trainingDayId).toBe(1);
    expect(schedule[3].trainingDayId).toBe(1); // cycle repeats
  });

  it('generates empty schedule for totalDays=0', () => {
    const schedule = generateSchedule('2026-01-01', dayOrder, restDays, 0);
    expect(schedule).toEqual([]);
  });
});

describe('getScheduleForDate', () => {
  const dayOrder = [1, 2, 3];
  const restDays = 1;

  it('returns correct training day for start date', () => {
    const result = getScheduleForDate('2026-03-02', '2026-03-02', dayOrder, restDays);
    expect(result).toMatchObject({ trainingDayId: 1, isRest: false, weekNum: 1 });
  });

  it('returns rest day correctly', () => {
    const result = getScheduleForDate('2026-03-05', '2026-03-02', dayOrder, restDays);
    expect(result).toMatchObject({ trainingDayId: null, isRest: true });
  });

  it('returns null for dates before start', () => {
    const result = getScheduleForDate('2026-03-01', '2026-03-02', dayOrder, restDays);
    expect(result).toBeNull();
  });

  it('works for dates far in the future', () => {
    // 28 days later: 28 / 4 = 7 full cycles, position 0 → pull day
    const result = getScheduleForDate('2026-03-30', '2026-03-02', dayOrder, restDays);
    expect(result).toMatchObject({ trainingDayId: 1, isRest: false });
  });

  it('week number increments every 7 days', () => {
    const result = getScheduleForDate('2026-03-09', '2026-03-02', dayOrder, restDays);
    expect(result?.weekNum).toBe(2); // day 7 → week 2
  });
});

describe('hasRestBetween', () => {
  it('no rest between consecutive training days in same cycle', () => {
    // pull(0) → squat(1): no rest
    expect(hasRestBetween(0, 1, 1)).toBe(false);
    // squat(1) → push(2): no rest
    expect(hasRestBetween(1, 2, 1)).toBe(false);
  });

  it('has rest between last day and first day of next cycle', () => {
    // push(2) → pull(0): rest day in between
    expect(hasRestBetween(2, 0, 1)).toBe(true);
  });

  it('same position means new cycle (has rest)', () => {
    expect(hasRestBetween(0, 0, 1)).toBe(true);
  });

  it('no rest buffer when restDays=0', () => {
    expect(hasRestBetween(2, 0, 0)).toBe(false);
  });
});
