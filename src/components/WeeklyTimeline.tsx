import React, { useState } from 'react';
import { useDaymark } from '../context/DaymarkContext';
import {
  computeDayTimelineLayout,
  formatDayHeader,
  getDaysOfWeek,
  getTodayDateString,
  minutesToTime,
  timeToMinutes,
} from '../utils/dateUtils';
import { Activity, ActivityCategory } from '../types';
import { Check, Clock, ChevronDown, ChevronUp, Edit3, Plus } from 'lucide-react';

const CATEGORY_STYLES: Record<
  ActivityCategory,
  { bg: string; border: string; borderLeft: string; text: string; badgeBg: string; badgeText: string }
> = {
  University: {
    bg: 'bg-blue-50/90 dark:bg-blue-950/40',
    border: 'border-blue-200 dark:border-blue-800/60',
    borderLeft: 'border-l-[#3276F6]',
    text: 'text-blue-950 dark:text-blue-100',
    badgeBg: 'bg-[#3276F6]',
    badgeText: 'text-white',
  },
  Work: {
    bg: 'bg-amber-50/90 dark:bg-amber-950/40',
    border: 'border-amber-200 dark:border-amber-800/60',
    borderLeft: 'border-l-[#F1A43B]',
    text: 'text-amber-950 dark:text-amber-100',
    badgeBg: 'bg-[#F1A43B]',
    badgeText: 'text-white',
  },
  Shift: {
    bg: 'bg-rose-50/90 dark:bg-rose-950/40',
    border: 'border-rose-200 dark:border-rose-800/60',
    borderLeft: 'border-l-[#FF765E]',
    text: 'text-rose-950 dark:text-rose-100',
    badgeBg: 'bg-[#FF765E]',
    badgeText: 'text-white',
  },
  Health: {
    bg: 'bg-teal-50/90 dark:bg-teal-950/40',
    border: 'border-teal-200 dark:border-teal-800/60',
    borderLeft: 'border-l-[#20AF9B]',
    text: 'text-teal-950 dark:text-teal-100',
    badgeBg: 'bg-[#20AF9B]',
    badgeText: 'text-white',
  },
  Faith: {
    bg: 'bg-purple-50/90 dark:bg-purple-950/40',
    border: 'border-purple-200 dark:border-purple-800/60',
    borderLeft: 'border-l-[#9570F5]',
    text: 'text-purple-950 dark:text-purple-100',
    badgeBg: 'bg-[#9570F5]',
    badgeText: 'text-white',
  },
  Business: {
    bg: 'bg-indigo-50/90 dark:bg-indigo-950/40',
    border: 'border-indigo-200 dark:border-indigo-800/60',
    borderLeft: 'border-l-[#615CFA]',
    text: 'text-indigo-950 dark:text-indigo-100',
    badgeBg: 'bg-[#615CFA]',
    badgeText: 'text-white',
  },
  Personal: {
    bg: 'bg-emerald-50/90 dark:bg-emerald-950/40',
    border: 'border-emerald-200 dark:border-emerald-800/60',
    borderLeft: 'border-l-[#10B981]',
    text: 'text-emerald-950 dark:text-emerald-100',
    badgeBg: 'bg-[#10B981]',
    badgeText: 'text-white',
  },
  Other: {
    bg: 'bg-slate-100/90 dark:bg-slate-800/50',
    border: 'border-slate-300 dark:border-slate-700',
    borderLeft: 'border-l-slate-500',
    text: 'text-slate-900 dark:text-slate-100',
    badgeBg: 'bg-slate-500',
    badgeText: 'text-white',
  },
};

export const WeeklyTimeline: React.FC = () => {
  const {
    currentWeekMonday,
    activities,
    selectedDate,
    setSelectedDate,
    expandedDay,
    setExpandedDay,
    dayNotes,
    saveDayNote,
    preferences,
    toggleActivityComplete,
    openActivityModal,
  } = useDaymark();

  const [editingDayTypeDate, setEditingDayTypeDate] = useState<string | null>(null);
  const [dayTypeInputValue, setDayTypeInputValue] = useState<string>('');

  const daysOfWeek = getDaysOfWeek(currentWeekMonday);
  const today = getTodayDateString();

  // Determine global min and max display hours across the week's activities
  const weekActivities = activities.filter(a => daysOfWeek.includes(a.date) && !a.cancelled);
  let globalMinHour = preferences.startHour;
  let globalMaxHour = preferences.endHour;

  for (const act of weekActivities) {
    const sH = Math.floor(timeToMinutes(act.startTime) / 60);
    const eH = Math.ceil(timeToMinutes(act.endTime) / 60);
    if (sH < globalMinHour) globalMinHour = Math.max(0, sH);
    if (eH > globalMaxHour) globalMaxHour = Math.min(24, eH);
  }

  const totalHours = Math.max(1, globalMaxHour - globalMinHour);
  const totalMinutes = totalHours * 60;
  const startMinute = globalMinHour * 60;

  // Generate hourly markers for ruler
  const hourMarkers: number[] = [];
  for (let h = globalMinHour; h <= globalMaxHour; h += 2) {
    hourMarkers.push(h);
  }

  // Today current time indicator
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const isNowWithinRange = currentMinutes >= startMinute && currentMinutes <= startMinute + totalMinutes;
  const nowLeftPercent = isNowWithinRange ? ((currentMinutes - startMinute) / totalMinutes) * 100 : null;

  const handleTimelineClick = (date: string, e: React.MouseEvent<HTMLDivElement>) => {
    // Prevent if clicked an activity block directly
    if ((e.target as HTMLElement).closest('[data-activity-id]')) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickFraction = Math.max(0, Math.min(1, clickX / rect.width));
    const clickedMinute = Math.round((startMinute + clickFraction * totalMinutes) / 15) * 15;

    const startTime = minutesToTime(clickedMinute);
    const endTime = minutesToTime(clickedMinute + 60);

    openActivityModal({
      date,
      startTime,
      endTime,
      category: 'University',
    });
  };

  const handleSaveDayType = async (date: string) => {
    const existing = dayNotes.find(n => n.date === date);
    await saveDayNote({
      date,
      dayType: dayTypeInputValue.trim(),
      notes: existing?.notes,
      highlight: existing?.highlight,
    });
    setEditingDayTypeDate(null);
  };

  return (
    <div className="space-y-2.5">
      {/* Time Scale Ruler Header with Exact Grid Alignment */}
      <div className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 shadow-2xs">
        <div className="flex items-center">
          {/* Day column header with fixed width */}
          <div className="w-40 sm:w-48 shrink-0 pr-4 flex items-center justify-between border-r border-[var(--border-subtle)]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Day & Type
            </span>
          </div>

          {/* Timeline Ruler */}
          <div className="relative flex-1 h-5 overflow-visible select-none px-2">
            {hourMarkers.map((hour) => {
              const leftPercent = ((hour * 60 - startMinute) / totalMinutes) * 100;
              return (
                <div
                  key={hour}
                  className="absolute transform -translate-x-1/2 flex flex-col items-center"
                  style={{ left: `${leftPercent}%` }}
                >
                  <span className="font-mono text-[11px] font-semibold text-[var(--text-secondary)]">
                    {String(hour).padStart(2, '0')}:00
                  </span>
                  <div className="w-[1.5px] h-1.5 bg-[var(--border-strong)] mt-0.5" />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 7 Vertically Stacked Day Rows */}
      <div className="space-y-2">
        {daysOfWeek.map((dateStr) => {
          const { dayName, dayNumber, isToday } = formatDayHeader(dateStr);
          const isSelected = selectedDate === dateStr;
          const isExpanded = expandedDay === dateStr;

          const dayActs = activities.filter(a => a.date === dateStr && !a.cancelled);
          const { layoutItems } = computeDayTimelineLayout(dayActs, globalMinHour, globalMaxHour);

          const noteRecord = dayNotes.find(n => n.date === dateStr);
          const dayType =
            noteRecord?.dayType ||
            (dayName === 'Sunday'
              ? 'Rest & Family'
              : dayName === 'Saturday'
              ? 'Project Sprint'
              : 'University & Study');

          const maxLanes = layoutItems.length > 0 ? Math.max(...layoutItems.map(i => i.lane)) + 1 : 1;
          const timelineHeight = Math.max(54, maxLanes * 38 + 14);

          return (
            <div
              key={dateStr}
              className={`group relative rounded-xl border transition-all duration-150 ${
                isSelected
                  ? 'border-[#615CFA] bg-[var(--bg-surface)] shadow-md ring-1 ring-[#615CFA]/20'
                  : isToday
                  ? 'border-amber-400 bg-[var(--bg-surface)] shadow-xs'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex flex-col md:flex-row items-stretch">
                {/* Left Day Header Card */}
                <div
                  onClick={() => setSelectedDate(dateStr)}
                  className={`w-full md:w-48 shrink-0 p-3.5 flex md:flex-col justify-between items-center md:items-start border-b md:border-b-0 md:border-r border-[var(--border-subtle)] cursor-pointer transition-colors ${
                    isSelected ? 'bg-indigo-50/50 dark:bg-indigo-950/20' : 'hover:bg-[var(--bg-surface-subtle)]/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Day number badge */}
                    <div
                      className={`flex flex-col items-center justify-center w-11 h-11 rounded-xl font-mono font-bold text-base transition-all ${
                        isToday
                          ? 'bg-gradient-to-tr from-[#F1A43B] to-[#FF765E] text-white shadow-xs'
                          : isSelected
                          ? 'bg-[#615CFA] text-white shadow-xs'
                          : 'bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                      }`}
                    >
                      <span className="text-[10px] uppercase font-sans font-bold tracking-tight opacity-80">
                        {dayName.slice(0, 3)}
                      </span>
                      <span>{dayNumber}</span>
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[var(--text-primary)]">
                          {dayName}
                        </span>
                        {isToday && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                            Today
                          </span>
                        )}
                      </div>

                      {/* Editable Day Label */}
                      {editingDayTypeDate === dateStr ? (
                        <div
                          className="flex items-center gap-1 mt-1"
                          onClick={e => e.stopPropagation()}
                        >
                          <input
                            type="text"
                            value={dayTypeInputValue}
                            onChange={e => setDayTypeInputValue(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') handleSaveDayType(dateStr);
                              if (e.key === 'Escape') setEditingDayTypeDate(null);
                            }}
                            autoFocus
                            className="text-[11px] px-2 py-0.5 rounded-md border border-[#615CFA] bg-[var(--bg-surface)] text-[var(--text-primary)] w-28 focus:outline-none"
                            placeholder="e.g. University"
                          />
                          <button
                            onClick={() => handleSaveDayType(dateStr)}
                            className="p-1 text-[#615CFA] hover:bg-indigo-50 rounded text-xs font-bold"
                          >
                            ✓
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            setEditingDayTypeDate(dateStr);
                            setDayTypeInputValue(dayType);
                          }}
                          className="group/tag mt-0.5 flex items-center gap-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[#615CFA] transition-colors text-left"
                          title="Click to edit day label"
                        >
                          <span className="truncate max-w-[110px]">{dayType}</span>
                          <Edit3 className="w-2.5 h-2.5 opacity-0 group-hover/tag:opacity-100 text-[#615CFA]" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Day activity count & workspace button */}
                  <div className="flex items-center gap-2 mt-2 w-full justify-between">
                    <span className="text-[11px] font-mono text-[var(--text-muted)] font-medium">
                      {dayActs.length} {dayActs.length === 1 ? 'event' : 'events'}
                    </span>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedDate(dateStr);
                        setExpandedDay(isExpanded ? null : dateStr);
                      }}
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-lg flex items-center gap-1 transition-all ${
                        isExpanded
                          ? 'bg-[#615CFA] text-white shadow-xs'
                          : 'text-[#615CFA] hover:bg-indigo-50 dark:hover:bg-indigo-950/40'
                      }`}
                      title={isExpanded ? 'Collapse Workspace' : 'Open Day Workspace'}
                    >
                      <span>{isExpanded ? 'Collapse' : 'Workspace'}</span>
                      {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                  </div>
                </div>

                {/* Right Horizontal Timeline */}
                <div
                  onClick={(e) => handleTimelineClick(dateStr, e)}
                  className="relative flex-1 p-2 overflow-x-auto timeline-scroll select-none cursor-pointer min-h-[54px]"
                  style={{ height: `${timelineHeight}px` }}
                  title="Click empty timeline area to schedule an activity"
                >
                  {/* Vertical hour guidelines */}
                  <div className="absolute inset-0 pointer-events-none flex">
                    {hourMarkers.map((hour) => {
                      const leftPercent = ((hour * 60 - startMinute) / totalMinutes) * 100;
                      return (
                        <div
                          key={hour}
                          className="absolute top-0 bottom-0 w-[1px] border-r border-[var(--border-subtle)] border-dashed opacity-60"
                          style={{ left: `${leftPercent}%` }}
                        />
                      );
                    })}
                  </div>

                  {/* Today's Live Current Time Marker */}
                  {isToday && nowLeftPercent !== null && (
                    <div
                      className="absolute top-0 bottom-0 z-20 pointer-events-none flex flex-col items-center"
                      style={{ left: `${nowLeftPercent}%` }}
                    >
                      <div className="w-2.5 h-2.5 rounded-full bg-[#FF765E] ring-2 ring-white dark:ring-slate-900 shadow-xs" />
                      <div className="w-[2px] h-full bg-[#FF765E]" />
                    </div>
                  )}

                  {/* Activity Blocks */}
                  {layoutItems.map(({ activity, leftPercent, widthPercent, lane }) => {
                    const style = CATEGORY_STYLES[activity.category] || CATEGORY_STYLES.Other;
                    const topPx = 6 + lane * 36;

                    return (
                      <div
                        key={activity.id}
                        data-activity-id={activity.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          openActivityModal(activity);
                        }}
                        style={{
                          left: `${leftPercent}%`,
                          width: `${widthPercent}%`,
                          top: `${topPx}px`,
                          height: '32px',
                        }}
                        className={`absolute z-10 px-2.5 py-1 rounded-lg border border-l-4 flex items-center justify-between gap-1.5 shadow-xs cursor-pointer transition-all hover:scale-[1.01] hover:z-30 hover:shadow-md ${style.bg} ${style.border} ${style.borderLeft} ${
                          activity.completed ? 'opacity-85' : ''
                        }`}
                        title={`${activity.title} (${activity.startTime}–${activity.endTime}) - ${activity.category}`}
                      >
                        {/* Title and Time info */}
                        <div className="flex items-center gap-1.5 min-w-0 overflow-hidden">
                          <span
                            className={`text-xs font-bold truncate ${style.text} ${
                              activity.completed ? 'line-through text-opacity-75' : ''
                            }`}
                          >
                            {activity.title}
                          </span>
                          <span className="font-mono text-[10px] text-[var(--text-secondary)] font-medium hidden sm:inline shrink-0">
                            {activity.startTime}–{activity.endTime}
                          </span>
                        </div>

                        {/* Completion checkmark */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleActivityComplete(activity.id);
                          }}
                          className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border transition-all ${
                            activity.completed
                              ? 'bg-[#20AF9B] border-[#20AF9B] text-white shadow-2xs'
                              : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-[#615CFA]'
                          }`}
                          title={activity.completed ? 'Mark incomplete' : 'Mark completed'}
                        >
                          {activity.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </button>
                      </div>
                    );
                  })}

                  {/* Empty state hint */}
                  {dayActs.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-xs text-[var(--text-muted)] font-medium">
                      + Click anywhere on the timeline to add an activity
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
