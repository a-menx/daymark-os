import React from 'react';
import { useDaymark } from '../context/DaymarkContext';
import { formatDuration, formatWeekRange, getDaysOfWeek, getTodayDateString } from '../utils/dateUtils';
import { ChevronLeft, ChevronRight, Calendar, Plus, Clock, CheckCircle2, Flame } from 'lucide-react';

export const CompactWeekHeader: React.FC = () => {
  const {
    currentWeekMonday,
    goToPrevWeek,
    goToNextWeek,
    goToCurrentWeek,
    openActivityModal,
    activities,
    tasks,
    habitLogs,
  } = useDaymark();

  const today = getTodayDateString();
  const weekDates = getDaysOfWeek(currentWeekMonday);
  const isCurrentWeek = weekDates.includes(today);

  // Grounded factual metrics for this week
  const weekActivities = activities.filter(a => weekDates.includes(a.date) && !a.cancelled);
  const completedActivities = weekActivities.filter(a => a.completed);
  const plannedMinutes = weekActivities.reduce((acc, a) => acc + (a.plannedDurationMinutes || 0), 0);
  const recordedMinutes = completedActivities.reduce(
    (acc, a) => acc + (a.actualDurationMinutes || a.plannedDurationMinutes || 0),
    0
  );

  const weekTasks = tasks.filter(t => t.scheduledDate && weekDates.includes(t.scheduledDate));
  const completedTasks = weekTasks.filter(t => t.status === 'done');

  return (
    <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-4 sm:p-5 shadow-xs transition-all">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Left: Week context & Date Range */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Weekly Schedule
            </h1>
            <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#615CFA]/10 text-[#615CFA] border border-[#615CFA]/20">
              {formatWeekRange(currentWeekMonday)}
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Organized horizontal timeline for classes, work shifts, training, and priorities.
          </p>
        </div>

        {/* Right: Real Metrics & Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Grounded Factual Summary Counters */}
          <div className="hidden sm:flex items-center gap-3 py-1.5 px-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs">
            <div className="flex items-center gap-1.5" title="Planned hours vs logged actual time">
              <Clock className="w-3.5 h-3.5 text-[#3276F6]" />
              <span className="font-mono font-semibold text-[var(--text-primary)]">
                {formatDuration(plannedMinutes)}
              </span>
              <span className="text-[10px] text-[var(--text-muted)] font-mono">
                ({formatDuration(recordedMinutes)} done)
              </span>
            </div>

            <div className="w-[1px] h-4 bg-[var(--border-subtle)]" />

            <div className="flex items-center gap-1.5" title="Completed activities this week">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#20AF9B]" />
              <span className="font-mono font-semibold text-[var(--text-primary)]">
                {completedActivities.length}/{weekActivities.length}
              </span>
              <span className="text-[10px] text-[var(--text-muted)]">acts</span>
            </div>
          </div>

          {/* Week Navigation Buttons */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
            <button
              onClick={goToPrevWeek}
              title="Previous Week"
              className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] rounded-lg transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={goToCurrentWeek}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                isCurrentWeek
                  ? 'bg-[#615CFA] text-white shadow-xs'
                  : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface)]'
              }`}
            >
              Current Week
            </button>
            <button
              onClick={goToNextWeek}
              title="Next Week"
              className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] rounded-lg transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Prominent Add Activity Button */}
          <button
            onClick={() => openActivityModal()}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white btn-glow-primary rounded-xl shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Add Activity</span>
          </button>
        </div>
      </div>
    </div>
  );
};
