import { Activity } from '../types';

/**
 * Parses YYYY-MM-DD into a local Date without timezone shifting.
 */
export function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Formats a Date object into YYYY-MM-DD.
 */
export function formatLocalDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns today's date in YYYY-MM-DD.
 */
export function getTodayDateString(): string {
  return formatLocalDate(new Date());
}

/**
 * Gets the Monday of the week for the given date string.
 */
export function getMondayOfWeek(dateStr: string): string {
  const d = parseLocalDate(dateStr);
  const day = d.getDay();
  // In JS, 0 is Sunday, 1 is Monday, ... 6 is Saturday
  // Distance to Monday: if day === 0 (Sunday), diff is -6 days; otherwise 1 - day.
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return formatLocalDate(d);
}

/**
 * Returns all 7 dates (Monday to Sunday) for the given weekStart (Monday).
 */
export function getDaysOfWeek(mondayStr: string): string[] {
  const monday = parseLocalDate(mondayStr);
  const days: string[] = [];
  for (let i = 0; i < 7; i++) {
    const current = new Date(monday);
    current.setDate(monday.getDate() + i);
    days.push(formatLocalDate(current));
  }
  return days;
}

/**
 * Move week forward or backward by n weeks.
 */
export function shiftWeek(mondayStr: string, weeks: number): string {
  const d = parseLocalDate(mondayStr);
  d.setDate(d.getDate() + weeks * 7);
  return formatLocalDate(d);
}

/**
 * Resolves activities for a specific date, incorporating:
 * 1. Standard activities where `activity.date === targetDate`
 * 2. Standing recurring routines (`activity.isStandingRoutine === true`):
 *    - matching the day of the week
 *    - AND targetDate is NOT in `activity.excludedDates`
 */
export function getActivitiesForDate(activities: Activity[], targetDate: string): Activity[] {
  const targetDayOfWeek = parseLocalDate(targetDate).getDay();

  return activities
    .filter(a => {
      if (a.cancelled) return false;

      // 1. Exact date match
      if (a.date === targetDate) {
        // If it's a standing routine on its origin date, check if excluded
        if (a.isStandingRoutine && a.excludedDates?.includes(targetDate)) {
          return false;
        }
        return true;
      }

      // 2. Standing routine match on day-of-week across other weeks
      if (a.isStandingRoutine) {
        if (a.excludedDates?.includes(targetDate)) {
          return false;
        }

        const routineDayOfWeek = parseLocalDate(a.date).getDay();
        return routineDayOfWeek === targetDayOfWeek;
      }

      return false;
    })
    .map(a => {
      // If this is a standing routine, bind its completed state for targetDate
      if (a.isStandingRoutine) {
        const isCompletedForDate = a.completedDates 
          ? a.completedDates.includes(targetDate) 
          : (a.date === targetDate ? a.completed : false);
        return {
          ...a,
          date: targetDate, // projected onto targetDate
          completed: isCompletedForDate,
        };
      }
      return a;
    });
}

/**
 * Move date forward or backward by n days.
 */
export function shiftDate(dateStr: string, days: number): string {
  const d = parseLocalDate(dateStr);
  d.setDate(d.getDate() + days);
  return formatLocalDate(d);
}

/**
 * Formats a week date range nicely: "Oct 19 – Oct 25, 2026" or "Dec 28, 2026 – Jan 3, 2027"
 */
export function formatWeekRange(mondayStr: string): string {
  const monday = parseLocalDate(mondayStr);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const m1 = months[monday.getMonth()];
  const d1 = monday.getDate();
  const y1 = monday.getFullYear();

  const m2 = months[sunday.getMonth()];
  const d2 = sunday.getDate();
  const y2 = sunday.getFullYear();

  if (y1 !== y2) {
    return `${m1} ${d1}, ${y1} – ${m2} ${d2}, ${y2}`;
  }
  if (m1 !== m2) {
    return `${m1} ${d1} – ${m2} ${d2}, ${y1}`;
  }
  return `${m1} ${d1}–${d2}, ${y1}`;
}

export function formatDayHeader(dateStr: string): { dayName: string; dayNumber: number; monthName: string; isToday: boolean } {
  const d = parseLocalDate(dateStr);
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const todayStr = getTodayDateString();
  return {
    dayName: days[d.getDay()],
    dayNumber: d.getDate(),
    monthName: months[d.getMonth()],
    isToday: dateStr === todayStr,
  };
}

/**
 * Converts "HH:mm" to minutes from 00:00.
 */
export function timeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

/**
 * Converts minutes from 00:00 to "HH:mm".
 */
export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = Math.floor(minutes % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Formats duration in minutes to human readable string, e.g. "1h 30m" or "45m".
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export interface ActivityLayoutInfo {
  activity: Activity;
  startMinutes: number;
  endMinutes: number;
  durationMinutes: number;
  lane: number;
  totalLanes: number;
  leftPercent: number;
  widthPercent: number;
}

/**
 * Multi-lane layout algorithm for overlapping horizontal activity blocks.
 * Events that touch at endpoints are NOT considered overlaps (e.g. 10:00-11:00 and 11:00-12:00).
 */
export function computeDayTimelineLayout(
  activities: Activity[],
  minHour: number = 7,
  maxHour: number = 22
): {
  layoutItems: ActivityLayoutInfo[];
  displayMinHour: number;
  displayMaxHour: number;
} {
  // Determine if any activity goes beyond standard hours
  let effMin = minHour;
  let effMax = maxHour;

  for (const act of activities) {
    const sMin = timeToMinutes(act.startTime);
    const eMin = timeToMinutes(act.endTime);
    const startH = Math.floor(sMin / 60);
    const endH = Math.ceil(eMin / 60);
    if (startH < effMin) effMin = Math.max(0, startH);
    if (endH > effMax) effMax = Math.min(24, endH);
  }

  const rangeStartMinutes = effMin * 60;
  const rangeEndMinutes = effMax * 60;
  const totalRangeMinutes = Math.max(60, rangeEndMinutes - rangeStartMinutes);

  // Sort activities chronologically by startTime, then duration descending
  const sorted = [...activities].sort((a, b) => {
    const sA = timeToMinutes(a.startTime);
    const sB = timeToMinutes(b.startTime);
    if (sA !== sB) return sA - sB;
    return (timeToMinutes(b.endTime) - sB) - (timeToMinutes(a.endTime) - sA);
  });

  // Calculate overlapping groups & lane assignments
  // Calculate overlapping groups & lane assignments with visual clearance for min-w-[150px] capsules
  const laneEndTimes: number[] = [];
  const assignments: { activity: Activity; lane: number }[] = [];

  for (const act of sorted) {
    const s = timeToMinutes(act.startTime);
    // Provide at least 70 minutes clearance so 150px minimum width capsules stack into distinct lanes
    const visualClearance = Math.max(timeToMinutes(act.endTime) - s, 70);
    const e = s + visualClearance;

    // Find the first lane where laneEndTime <= s (strictly not overlapping)
    let placedLane = -1;
    for (let l = 0; l < laneEndTimes.length; l++) {
      if (laneEndTimes[l] <= s) {
        placedLane = l;
        laneEndTimes[l] = e;
        break;
      }
    }

    if (placedLane === -1) {
      placedLane = laneEndTimes.length;
      laneEndTimes.push(e);
    }

    assignments.push({ activity: act, lane: placedLane });
  }

  // Find max lane per overlapping cluster
  const layoutItems: ActivityLayoutInfo[] = assignments.map(({ activity, lane }) => {
    const startM = timeToMinutes(activity.startTime);
    const endM = Math.max(startM + 5, timeToMinutes(activity.endTime));
    const duration = endM - startM;

    // Calculate cluster max lanes
    let maxLaneInCluster = lane;
    for (const other of assignments) {
      const oStart = timeToMinutes(other.activity.startTime);
      const oEnd = Math.max(oStart + 5, timeToMinutes(other.activity.endTime));
      // Overlaps if not completely before and not completely after
      if (oStart < endM && oEnd > startM) {
        if (other.lane > maxLaneInCluster) {
          maxLaneInCluster = other.lane;
        }
      }
    }

    const left = Math.max(0, ((startM - rangeStartMinutes) / totalRangeMinutes) * 100);
    // Min visible width of 1.5% so short 10m items remain clickable
    const calculatedWidth = ((duration / totalRangeMinutes) * 100);
    const width = Math.max(1.5, Math.min(100 - left, calculatedWidth));

    return {
      activity,
      startMinutes: startM,
      endMinutes: endM,
      durationMinutes: duration,
      lane,
      totalLanes: maxLaneInCluster + 1,
      leftPercent: left,
      widthPercent: width,
    };
  });

  return {
    layoutItems,
    displayMinHour: effMin,
    displayMaxHour: effMax,
  };
}

/**
 * Detect scheduling conflicts for a day (overlapping items).
 */
export function findActivityConflicts(activities: Activity[]): { id1: string; id2: string; title1: string; title2: string; time: string }[] {
  const conflicts: { id1: string; id2: string; title1: string; title2: string; time: string }[] = [];
  const activeList = activities.filter(a => !a.cancelled);

  for (let i = 0; i < activeList.length; i++) {
    for (let j = i + 1; j < activeList.length; j++) {
      const a1 = activeList[i];
      const a2 = activeList[j];
      const s1 = timeToMinutes(a1.startTime);
      const e1 = timeToMinutes(a1.endTime);
      const s2 = timeToMinutes(a2.startTime);
      const e2 = timeToMinutes(a2.endTime);

      // Overlap exists if s1 < e2 && s2 < e1 (strictly touching endpoints s1 === e2 is NOT a conflict)
      if (s1 < e2 && s2 < e1) {
        conflicts.push({
          id1: a1.id,
          id2: a2.id,
          title1: a1.title,
          title2: a2.title,
          time: `${a1.startTime}–${a1.endTime} overlaps with ${a2.startTime}–${a2.endTime}`,
        });
      }
    }
  }
  return conflicts;
}
