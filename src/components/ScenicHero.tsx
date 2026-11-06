import React from 'react';
import { useDaymark } from '../context/DaymarkContext';
import { formatWeekRange, getTodayDateString } from '../utils/dateUtils';
import { ChevronLeft, ChevronRight, Calendar, Sparkles } from 'lucide-react';

export const ScenicHero: React.FC = () => {
  const {
    currentWeekMonday,
    goToPrevWeek,
    goToNextWeek,
    goToCurrentWeek,
    activities,
    tasks,
    habits,
    habitLogs,
    preferences,
    updatePreferences,
  } = useDaymark();

  // Grounded weekly stats calculations
  // Get all activities for the current 7 days
  const today = getTodayDateString();
  const weekStart = new Date(currentWeekMonday);
  const weekDates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    weekDates.push(d.toISOString().slice(0, 10));
  }

  const weekActivities = activities.filter(a => weekDates.includes(a.date) && !a.cancelled);
  const totalPlannedMinutes = weekActivities.reduce((acc, a) => acc + (a.plannedDurationMinutes || 0), 0);
  const completedActivities = weekActivities.filter(a => a.completed).length;

  const weekTasks = tasks.filter(t => t.scheduledDate && weekDates.includes(t.scheduledDate));
  const completedTasks = weekTasks.filter(t => t.status === 'done').length;

  // Habits active this week
  const habitLogsThisWeek = habitLogs.filter(hl => weekDates.includes(hl.date) && hl.completed).length;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xs transition-all duration-300">
      {/* Background Scenic Landscape SVG artwork inspired by Reference 01 & 04 */}
      <div className="absolute inset-0 pointer-events-none opacity-40 dark:opacity-20 overflow-hidden">
        <svg
          viewBox="0 0 1200 240"
          preserveAspectRatio="none"
          className="w-full h-full object-cover"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="scenicSky" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#D7E4E0" stopOpacity="0.8" />
              <stop offset="60%" stopColor="#F2EFE6" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="mountainGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#5E8077" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#37636E" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="mountainGrad2" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#243D37" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#1C2D27" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="lakeReflect" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3F6F7A" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#D7E4E0" stopOpacity="0.05" />
            </linearGradient>
          </defs>

          {/* Sky background */}
          <rect width="1200" height="240" fill="url(#scenicSky)" />

          {/* Distant majestic alpine mountain silhouettes */}
          <path
            d="M0,180 L140,90 L260,150 L420,60 L560,140 L700,75 L850,160 L1020,80 L1200,155 L1200,240 L0,240 Z"
            fill="url(#mountainGrad1)"
          />
          {/* Closer ridge with topographic contours */}
          <path
            d="M0,200 L180,120 L310,165 L520,105 L680,180 L840,115 L990,175 L1200,130 L1200,240 L0,240 Z"
            fill="url(#mountainGrad2)"
          />
          {/* Alpine Lake Reflection Band */}
          <rect y="195" width="1200" height="45" fill="url(#lakeReflect)" />
        </svg>
      </div>

      {/* Editorial Content Container */}
      <div className="relative z-10 px-6 py-6 md:px-8 md:py-7 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          {/* Editorial date kicker */}
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-sage)]">
            <span>Weekly Operating Workspace</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{formatWeekRange(currentWeekMonday)}</span>
          </div>

          <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-medium tracking-tight text-[var(--text-primary)]">
            Daymark
          </h1>

          <p className="text-sm md:text-base text-[var(--text-secondary)] max-w-xl">
            A quiet space for university, work shifts, health, faith, and deliberate long-term direction.
          </p>
        </div>

        {/* Right side: Navigation & Real Metrics */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          {/* Grounded factual metrics */}
          <div className="flex items-center gap-4 py-2 px-3.5 rounded-xl bg-[var(--bg-primary)]/80 border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
            <div>
              <span className="block font-mono font-semibold text-sm text-[var(--text-primary)]">
                {Math.round((totalPlannedMinutes / 60) * 10) / 10}h
              </span>
              <span>Planned</span>
            </div>
            <div className="w-[1px] h-7 bg-[var(--border-subtle)]" />
            <div>
              <span className="block font-mono font-semibold text-sm text-[var(--text-primary)]">
                {completedActivities}/{weekActivities.length}
              </span>
              <span>Activities</span>
            </div>
            <div className="w-[1px] h-7 bg-[var(--border-subtle)]" />
            <div>
              <span className="block font-mono font-semibold text-sm text-[var(--text-primary)]">
                {habitLogsThisWeek}
              </span>
              <span>Habit Logs</span>
            </div>
          </div>

          {/* Week Navigation Controls */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xs">
            <button
              onClick={goToPrevWeek}
              title="Previous Week"
              className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] rounded-lg transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={goToCurrentWeek}
              className="px-3 py-1 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] rounded-lg transition-colors whitespace-nowrap"
            >
              Today
            </button>
            <button
              onClick={goToNextWeek}
              title="Next Week"
              className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] rounded-lg transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
