import { describe, expect, it } from 'vitest';
import { Activity } from '../types';
import {
  computeDayTimelineLayout,
  findActivityConflicts,
  formatDuration,
  getActivitiesForDate,
  getDaysOfWeek,
  getMondayOfWeek,
  minutesToTime,
  shiftDate,
  shiftWeek,
  timeToMinutes,
} from './dateUtils';

const makeActivity = (overrides: Partial<Activity> = {}): Activity => ({
  id: 'act-1',
  title: 'Focus Block',
  date: '2026-11-02', // Monday
  startTime: '09:00',
  endTime: '10:30',
  category: 'Work',
  completed: false,
  plannedDurationMinutes: 90,
  ...overrides,
});

describe('dateUtils — date and time helpers', () => {
  it('computes Monday of the week for weekdays, Sundays, and year boundaries', () => {
    expect(getMondayOfWeek('2026-11-04')).toBe('2026-11-02'); // Wednesday -> Monday
    expect(getMondayOfWeek('2026-11-08')).toBe('2026-11-02'); // Sunday -> same week Monday
    expect(getMondayOfWeek('2027-01-01')).toBe('2026-12-28'); // Friday across year boundary
  });

  it('generates 7 consecutive days from Monday and shifts weeks/dates', () => {
    const days = getDaysOfWeek('2026-12-28');
    expect(days).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ]);
    expect(shiftWeek('2026-11-02', 1)).toBe('2026-11-09');
    expect(shiftWeek('2026-11-02', -1)).toBe('2026-10-26');
    expect(shiftDate('2026-11-02', 6)).toBe('2026-11-08');
  });

  it('converts between HH:mm strings and minutes and formats durations', () => {
    expect(timeToMinutes('07:30')).toBe(450);
    expect(minutesToTime(450)).toBe('07:30');
    expect(formatDuration(45)).toBe('45m');
    expect(formatDuration(120)).toBe('2h');
    expect(formatDuration(135)).toBe('2h 15m');
  });
});

describe('dateUtils — standing routines & day resolution', () => {
  it('projects standing routines to matching weekdays and respects excludedDates & completedDates', () => {
    const routine = makeActivity({
      id: 'routine-mon',
      title: 'Morning Prayer',
      date: '2026-11-02', // Monday
      isStandingRoutine: true,
      completed: true,
      completedDates: ['2026-11-02'],
      excludedDates: ['2026-11-16'],
    });
    const cancelled = makeActivity({
      id: 'act-cancelled',
      date: '2026-11-09',
      cancelled: true,
    });

    // Origin date: completed
    const originDay = getActivitiesForDate([routine, cancelled], '2026-11-02');
    expect(originDay).toHaveLength(1);
    expect(originDay[0].completed).toBe(true);

    // Next Monday: projected, not yet completed for that date, cancelled activity ignored
    const nextMonday = getActivitiesForDate([routine, cancelled], '2026-11-09');
    expect(nextMonday).toHaveLength(1);
    expect(nextMonday[0].date).toBe('2026-11-09');
    expect(nextMonday[0].completed).toBe(false);

    // Excluded Monday: skipped
    expect(getActivitiesForDate([routine], '2026-11-16')).toHaveLength(0);

    // Non-matching weekday (Tuesday): not included
    expect(getActivitiesForDate([routine], '2026-11-03')).toHaveLength(0);
  });
});

describe('dateUtils — timeline layout & conflict detection', () => {
  it('treats touching endpoints as non-conflicting and flags overlapping blocks', () => {
    const a1 = makeActivity({ id: '1', title: 'Lecture', startTime: '09:00', endTime: '11:00' });
    const a2 = makeActivity({ id: '2', title: 'Lab', startTime: '11:00', endTime: '12:30' });
    const a3 = makeActivity({ id: '3', title: 'Overlap', startTime: '10:30', endTime: '12:00' });
    const cancelled = makeActivity({ id: '4', startTime: '09:30', endTime: '10:00', cancelled: true });

    expect(findActivityConflicts([a1, a2, cancelled])).toEqual([]);

    const conflicts = findActivityConflicts([a1, a2, a3]);
    expect(conflicts).toHaveLength(2);
    expect(conflicts.map((c) => [c.id1, c.id2])).toEqual([
      ['1', '3'],
      ['2', '3'],
    ]);
  });

  it('assigns separate lanes for overlapping activities and expands visible hour bounds', () => {
    const early = makeActivity({ id: 'early', startTime: '05:30', endTime: '06:30' });
    const blockA = makeActivity({ id: 'a', startTime: '09:00', endTime: '11:00' });
    const blockB = makeActivity({ id: 'b', startTime: '10:00', endTime: '11:30' });
    const late = makeActivity({ id: 'late', startTime: '22:15', endTime: '23:30' });

    const layout = computeDayTimelineLayout([early, blockA, blockB, late], 7, 22);
    expect(layout.displayMinHour).toBe(5);
    expect(layout.displayMaxHour).toBe(24);

    const itemA = layout.layoutItems.find((i) => i.activity.id === 'a')!;
    const itemB = layout.layoutItems.find((i) => i.activity.id === 'b')!;
    expect(itemA.lane).not.toBe(itemB.lane);
    expect(itemA.totalLanes).toBeGreaterThanOrEqual(2);
  });
});
