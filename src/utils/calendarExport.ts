import type { Activity } from '../types';

const CRLF = '\r\n';
const encoder = new TextEncoder();

function escapeText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n?|\n/g, '\\n')
    .replace(/[;,]/g, '\\$&');
}

// RFC 5545 counts UTF-8 octets, including the leading space of folded lines.
function foldLine(line: string): string {
  let folded = '';
  let length = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (length + size > 75) {
      folded += CRLF + ' ';
      length = 1;
    }
    folded += character;
    length += size;
  }
  return folded;
}

function parseDate(date: string): Date | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
  const parsed = new Date(`${date}T00:00:00Z`);
  if (!Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date) {
    return parsed;
  }
}

function localDateTime(date: string, time: string): string {
  return `${date.replace(/-/g, '')}T${time.replace(':', '')}00`;
}

function eventTimes(activity: Activity): { start: string; end: string } | undefined {
  const date = parseDate(activity.date);
  const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
  if (!date || !timePattern.test(activity.startTime) || !timePattern.test(activity.endTime)) return;

  const start = localDateTime(activity.date, activity.startTime);
  const [hour, minute] = activity.endTime.split(':').map(Number);
  // UTC is only used for date arithmetic. DTSTART/DTEND remain floating wall-clock times.
  date.setUTCHours(hour, minute);
  if (activity.endTime < activity.startTime) date.setUTCDate(date.getUTCDate() + 1);
  if (activity.endTime === activity.startTime) date.setUTCMinutes(date.getUTCMinutes() + 1);
  const end = date.toISOString().slice(0, 19).replace(/[-:]/g, '');
  return { start, end };
}

/** Serialize the complete schedule; recurring events are anchored to their saved dates. */
export function generateCalendarExport(activities: Activity[], now = new Date()): string {
  const stamp = now.toISOString().slice(0, 19).replace(/[-:]/g, '') + 'Z';
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Daymark//Schedule Export//EN', 'CALSCALE:GREGORIAN'];

  for (const activity of activities) {
    if (activity.cancelled) continue;
    const times = eventTimes(activity);
    if (!times) continue;

    lines.push(
      'BEGIN:VEVENT',
      `UID:${escapeText(activity.id)}@daymark.local`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${times.start}`,
      `DTEND:${times.end}`,
      `SUMMARY:${escapeText(activity.title)}`,
    );

    if (activity.description) lines.push(`DESCRIPTION:${escapeText(activity.description)}`);

    if (activity.isStandingRoutine) {
      lines.push('RRULE:FREQ=WEEKLY');
      const exceptions = [...new Set(activity.excludedDates)].filter(date => parseDate(date)).sort();
      if (exceptions.length) {
        lines.push(`EXDATE:${exceptions.map(date => localDateTime(date, activity.startTime)).join(',')}`);
      }
    }

    lines.push('END:VEVENT');
  }

  return [...lines, 'END:VCALENDAR'].map(foldLine).join(CRLF) + CRLF;
}
