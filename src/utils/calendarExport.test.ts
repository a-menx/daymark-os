import { describe, expect, it } from 'vitest';
import type { Activity } from '../types';
import { generateCalendarExport } from './calendarExport';

const activity: Activity = {
  id: 'study-1',
  title: 'Study',
  date: '2026-12-18',
  startTime: '09:30',
  endTime: '10:15',
  category: 'University',
  completed: false,
  plannedDurationMinutes: 45,
};
const now = new Date('2026-12-18T04:32:21Z');
const unfold = (calendar: string) => calendar.replace(/\r\n /g, '');

describe('generateCalendarExport', () => {
  it('writes RFC 5545 boundaries, a UTC timestamp, and floating local event times', () => {
    const calendar = generateCalendarExport([activity], now);
    expect(calendar.split('\r\n')).toEqual([
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Daymark//Schedule Export//EN',
      'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:study-1@daymark.local',
      'DTSTAMP:20261218T043221Z', 'DTSTART:20261218T093000', 'DTEND:20261218T101500',
      'SUMMARY:Study', 'END:VEVENT', 'END:VCALENDAR', '',
    ]);
  });

  it('escapes data values and folds long Unicode properties by UTF-8 octets', () => {
    const title = 'First\\second;third, fourth\r\nRRULE:FREQ=DAILY';
    const calendar = generateCalendarExport([{ ...activity, title, description: 'é🙂'.repeat(55) }], now);
    expect(unfold(calendar)).toContain('SUMMARY:First\\\\second\\;third\\, fourth\\nRRULE:FREQ=DAILY\r\n');
    expect(unfold(calendar)).toContain(`DESCRIPTION:${'é🙂'.repeat(55)}\r\n`);
    expect(calendar).toContain('\r\n ');
    for (const line of calendar.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });

  it('preserves the weekly anchor and writes unique exceptions using the local start time', () => {
    const calendar = generateCalendarExport([{
      ...activity,
      isStandingRoutine: true,
      excludedDates: ['2027-01-01', '2026-12-18', '2026-12-18', '2026-02-30'],
    }], now);
    expect(calendar).toContain('DTSTART:20261218T093000\r\n');
    expect(calendar).toContain('RRULE:FREQ=WEEKLY\r\n');
    expect(calendar).toContain('EXDATE:20261218T093000,20270101T093000\r\n');
  });

  it('skips cancelled/invalid activities and does not recur ordinary activities', () => {
    const calendar = generateCalendarExport([
      { ...activity, id: 'cancelled', cancelled: true },
      { ...activity, id: 'invalid', startTime: '99:00' },
      { ...activity, excludedDates: ['2026-12-18'] },
    ], now);
    expect(calendar.match(/BEGIN:VEVENT/g)).toHaveLength(1);
    expect(calendar).not.toMatch(/UID:(cancelled|invalid)|RRULE|EXDATE/);
  });

  it('carries midnight into the next date, including a new year, without changing zones', () => {
    const calendar = generateCalendarExport([
      { ...activity, date: '2026-12-31', startTime: '23:30', endTime: '00:15' },
      { ...activity, id: 'short-event', startTime: '23:59', endTime: '23:59' },
    ], now);
    expect(calendar).toContain('DTEND:20270101T001500\r\n');
    expect(calendar).toContain('DTEND:20261219T000000\r\n');
  });
});
