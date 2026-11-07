import React, { useState, useMemo, useCallback } from 'react';
import { useDaymark } from '../context/DaymarkContext';
import {
  computeDayTimelineLayout,
  findActivityConflicts,
  formatDayHeader,
  formatDuration,
  formatWeekRange,
  getActivitiesForDate,
  getDaysOfWeek,
  getTodayDateString,
  minutesToTime,
  parseLocalDate,
  shiftDate,
  timeToMinutes,
} from '../utils/dateUtils';
import { Activity, ActivityCategory } from '../types';
import { ChunkySticker } from './ChunkySticker';
import { DayFolderRow } from './DayFolderRow';
import { getRecommendedSticker } from '../utils/stickerEngine';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  CheckCircle2,
  Circle,
  AlertTriangle,
  FileText,
  Calendar,
  Trash2,
  Edit2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Check,
  Folder,
  Flame,
  Repeat,
} from 'lucide-react';

const CATEGORY_GLASS_STYLES: Record<
  ActivityCategory,
  { bg: string; border: string; text: string; badge: string; dot: string }
> = {
  University: {
    bg: 'bg-blue-600/90 hover:bg-blue-600',
    border: 'border-blue-400/60',
    text: 'text-white',
    badge: 'bg-blue-700/80 text-blue-100',
    dot: 'bg-blue-300',
  },
  Work: {
    bg: 'bg-amber-500/90 hover:bg-amber-500',
    border: 'border-amber-300/70',
    text: 'text-stone-950 font-bold',
    badge: 'bg-amber-600/80 text-amber-950',
    dot: 'bg-amber-950',
  },
  Shift: {
    bg: 'bg-orange-500/90 hover:bg-orange-500',
    border: 'border-orange-300/70',
    text: 'text-white',
    badge: 'bg-orange-600/80 text-orange-100',
    dot: 'bg-orange-200',
  },
  Health: {
    bg: 'bg-teal-600/90 hover:bg-teal-600',
    border: 'border-teal-400/60',
    text: 'text-white',
    badge: 'bg-teal-700/80 text-teal-100',
    dot: 'bg-teal-300',
  },
  Faith: {
    bg: 'bg-violet-600/90 hover:bg-violet-600',
    border: 'border-violet-400/60',
    text: 'text-white',
    badge: 'bg-violet-700/80 text-violet-100',
    dot: 'bg-violet-300',
  },
  Business: {
    bg: 'bg-indigo-600/90 hover:bg-indigo-600',
    border: 'border-indigo-400/60',
    text: 'text-white',
    badge: 'bg-indigo-700/80 text-indigo-100',
    dot: 'bg-indigo-300',
  },
  Personal: {
    bg: 'bg-emerald-600/90 hover:bg-emerald-600',
    border: 'border-emerald-400/60',
    text: 'text-white',
    badge: 'bg-emerald-700/80 text-emerald-100',
    dot: 'bg-emerald-300',
  },
  Other: {
    bg: 'bg-stone-600/90 hover:bg-stone-600',
    border: 'border-stone-400/60',
    text: 'text-white',
    badge: 'bg-stone-700/80 text-stone-200',
    dot: 'bg-stone-300',
  },
};

// Tactile folder tab tints from Reference 2 (GRID DAILY)
const FOLDER_TAB_COLORS = [
  'bg-[#DDD8D0] text-stone-800 border-stone-400/40 dark:bg-stone-800 dark:text-stone-200', // Mon
  'bg-[#CFD8DC] text-slate-800 border-slate-400/40 dark:bg-slate-800 dark:text-slate-200', // Tue
  'bg-[#D7CCC8] text-amber-900 border-amber-400/40 dark:bg-amber-950 dark:text-amber-200', // Wed
  'bg-[#C8E6C9] text-emerald-900 border-emerald-400/40 dark:bg-emerald-950 dark:text-emerald-200', // Thu
  'bg-[#FFE0B2] text-orange-900 border-orange-400/40 dark:bg-orange-950 dark:text-orange-200', // Fri
  'bg-[#E1BEE7] text-purple-900 border-purple-400/40 dark:bg-purple-950 dark:text-purple-200', // Sat
  'bg-[#F5F5F5] text-stone-900 border-stone-300 dark:bg-stone-900 dark:text-stone-100', // Sun
];

// Memoized Timeline Activity Bubble - Zero nested blur, GPU-composited urgent pulse
interface TimelineActivityBubbleProps {
  activity: Activity;
  leftPercent: number;
  widthPercent: number;
  lane: number;
  dateStr: string;
  onOpenModal: (act: Activity) => void;
  onToggleComplete: (id: string, date: string) => void;
  onHover: (info: { activity: Activity; x: number; y: number } | null) => void;
}

const TimelineActivityBubble: React.FC<TimelineActivityBubbleProps> = React.memo(({
  activity,
  leftPercent,
  widthPercent,
  lane,
  dateStr,
  onOpenModal,
  onToggleComplete,
  onHover,
}) => {
  const topPx = 6 + lane * 36;
  const rec = getRecommendedSticker(activity.category, activity.isUrgent, activity.isStandingRoutine);
  const shape = activity.stickerShape || rec.shape;
  const color = activity.stickerColor || rec.colorId;
  const icon = activity.stickerIcon || rec.iconKey;

  const durationMin = activity.plannedDurationMinutes || 60;
  const isShort = durationMin <= 45;
  const isVeryShort = durationMin <= 30;

  // Compute dynamic glass styling (zero nested blur overdraw)
  let bubbleClasses = '';
  if (activity.isUrgent) {
    bubbleClasses = 'bg-red-950/90 text-white border border-red-500 urgent-glow-pulse shadow-md';
  } else if (activity.isStandingRoutine) {
    bubbleClasses = 'bg-white/25 dark:bg-stone-900/50 text-stone-900 dark:text-stone-100 border-2 border-dashed border-white/80 dark:border-white/70 shadow-xs';
  } else {
    const style = CATEGORY_GLASS_STYLES[activity.category] || CATEGORY_GLASS_STYLES.Other;
    bubbleClasses = `${style.bg} ${style.border} ${style.text} shadow-xs`;
  }

  // Adaptive sizing for short activities & mobile viewports (15-45m blocks never overlap or clip)
  const capsuleSizeClasses = isVeryShort
    ? 'min-w-[65px] sm:min-w-[80px] max-w-[170px] px-1.5 py-0.5 rounded-xl gap-1 text-[10px]'
    : isShort
    ? 'min-w-[90px] sm:min-w-[110px] max-w-[210px] px-2 py-0.5 rounded-xl gap-1 text-[11px]'
    : 'min-w-[130px] sm:min-w-[150px] max-w-[260px] px-2.5 py-1 rounded-2xl gap-1.5 text-xs';

  const stickerPixelSize = isVeryShort ? 16 : isShort ? 18 : 20;

  return (
    <div
      data-activity-id={activity.id}
      onClick={(e) => {
        e.stopPropagation();
        onOpenModal(activity);
      }}
      onMouseEnter={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        onHover({
          activity,
          x: rect.left + rect.width / 2,
          y: rect.top,
        });
      }}
      onMouseLeave={() => onHover(null)}
      style={{
        left: `${leftPercent}%`,
        width: `${widthPercent}%`,
        top: `${topPx}px`,
        height: '32px',
      }}
      className={`activity-capsule absolute z-10 border flex items-center justify-between cursor-pointer will-change-transform transition-all duration-150 hover:scale-[1.03] hover:z-30 hover:shadow-xl ${capsuleSizeClasses} ${bubbleClasses}`}
    >
      <div className="flex items-center gap-1 min-w-0 flex-1 overflow-hidden">
        <ChunkySticker
          shape={shape}
          colorId={color}
          icon={icon}
          size={stickerPixelSize}
          tilt={-3}
          glow={activity.isUrgent}
          className="shrink-0 -ml-0.5"
        />

        {/* Hide secondary badges on short activities so titles like 15m prayers never clip */}
        {!isShort && activity.isUrgent && (
          <span className="hidden sm:inline-flex items-center gap-0.5 px-1 py-0.2 rounded text-[8px] font-mono font-black uppercase bg-red-600 text-white shadow-xs shrink-0">
            <Flame className="w-2.5 h-2.5" /> URGENT
          </span>
        )}

        {!isShort && activity.isStandingRoutine && (
          <span className="hidden sm:inline-flex items-center gap-0.5 px-1 py-0.2 rounded text-[8px] font-mono font-black uppercase bg-white/20 text-white/90 shrink-0">
            <Repeat className="w-2 h-2" /> ROUTINE
          </span>
        )}

        <span className="font-bold truncate leading-tight flex-1">
          {activity.title}
        </span>
        <span className="font-mono text-[8px] sm:text-[9px] opacity-80 shrink-0 font-bold ml-0.5">
          {activity.startTime}
        </span>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleComplete(activity.id, dateStr);
        }}
        className={`rounded-full flex items-center justify-center shrink-0 transition-all ml-1 ${
          isVeryShort ? 'w-3.5 h-3.5' : 'w-4 h-4'
        } ${
          activity.completed
            ? 'bg-white text-stone-950 shadow-xs'
            : 'border border-white/60 bg-black/20 hover:bg-white/30'
        }`}
        title={activity.completed ? 'Mark incomplete' : 'Mark completed'}
      >
        {activity.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
      </button>
    </div>
  );
});

TimelineActivityBubble.displayName = 'TimelineActivityBubble';

export const O2WeekWorkspace: React.FC = () => {
  const {
    currentWeekMonday,
    goToPrevWeek,
    goToNextWeek,
    goToCurrentWeek,
    selectedDate,
    setSelectedDate,
    expandedDay,
    setExpandedDay,
    activities,
    tasks,
    dayNotes,
    saveDayNote,
    preferences,
    toggleActivityComplete,
    openActivityModal,
    openTaskModal,
    quickAddTask,
    toggleTaskStatus,
    deleteActivity,
    deleteTask,
  } = useDaymark();

  const [hoveredActivity, setHoveredActivity] = useState<{
    activity: Activity;
    x: number;
    y: number;
  } | null>(null);

  const [quickTaskTitle, setQuickTaskTitle] = useState('');
  const [dayNoteText, setDayNoteText] = useState('');
  const [dayHighlightText, setDayHighlightText] = useState('');
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [routineToDelete, setRoutineToDelete] = useState<{ activity: Activity; targetDate: string } | null>(null);
  const [headerCardStyle, setHeaderCardStyle] = useState<'alabaster' | 'smoked'>('alabaster');

  const daysOfWeek = getDaysOfWeek(currentWeekMonday);
  const today = getTodayDateString();

  // If no day is explicitly expanded, default to today if in this week, or Monday
  const effectiveExpandedDay = expandedDay ?? (daysOfWeek.includes(today) ? today : daysOfWeek[0]);

  // Memoized Week Activities & Recurrence Projection
  const weekActivities = useMemo(() => {
    return daysOfWeek.flatMap(d => getActivitiesForDate(activities, d));
  }, [activities, currentWeekMonday]);

  // Memoized Global Timeline Bounds & Hour Markers
  const {
    globalMinHour,
    globalMaxHour,
    totalHours,
    totalMinutes,
    startMinute,
    hourMarkers,
  } = useMemo(() => {
    let minH = preferences.startHour;
    let maxH = preferences.endHour;

    for (const act of weekActivities) {
      const sH = Math.floor(timeToMinutes(act.startTime) / 60);
      const eH = Math.ceil(timeToMinutes(act.endTime) / 60);
      if (sH < minH) minH = Math.max(0, sH);
      if (eH > maxH) maxH = Math.min(24, eH);
    }

    const tHours = Math.max(1, maxH - minH);
    const markers: number[] = [];
    for (let h = minH; h <= maxH; h += 2) {
      markers.push(h);
    }

    return {
      globalMinHour: minH,
      globalMaxHour: maxH,
      totalHours: tHours,
      totalMinutes: tHours * 60,
      startMinute: minH * 60,
      hourMarkers: markers,
    };
  }, [weekActivities, preferences.startHour, preferences.endHour]);

  // Memoized 7-day multi-lane layout math pipeline
  const daysLayoutData = useMemo(() => {
    return daysOfWeek.map((dateStr, index) => {
      const dayActs = getActivitiesForDate(activities, dateStr);
      const { layoutItems } = computeDayTimelineLayout(dayActs, globalMinHour, globalMaxHour);
      const maxLanes = layoutItems.length > 0 ? Math.max(...layoutItems.map(i => i.lane)) + 1 : 1;
      const timelineHeight = Math.max(54, maxLanes * 40 + 14);
      return {
        dateStr,
        index,
        dayActs,
        layoutItems,
        timelineHeight,
      };
    });
  }, [activities, daysOfWeek, globalMinHour, globalMaxHour]);

  // Today current time indicator
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const isNowWithinRange = currentMinutes >= startMinute && currentMinutes <= startMinute + totalMinutes;
  const nowLeftPercent = isNowWithinRange ? ((currentMinutes - startMinute) / totalMinutes) * 100 : null;

  // Memoized Weekly Stats calculation for O2 Header
  const { plannedMinutes, loggedMinutes, completedCount, weekNumber } = useMemo(() => {
    const planned = weekActivities.reduce((acc, a) => acc + (a.plannedDurationMinutes || 0), 0);
    const completed = weekActivities.filter(a => a.completed);
    const logged = completed.reduce(
      (acc, a) => acc + (a.actualDurationMinutes || a.plannedDurationMinutes || 0),
      0
    );
    const mondayDate = parseLocalDate(currentWeekMonday);
    const startOfYear = new Date(mondayDate.getFullYear(), 0, 1);
    const wkNum = Math.ceil((((mondayDate.getTime() - startOfYear.getTime()) / 86400000) + startOfYear.getDay() + 1) / 7);

    return {
      plannedMinutes: planned,
      loggedMinutes: logged,
      completedCount: completed.length,
      weekNumber: wkNum,
    };
  }, [weekActivities, currentWeekMonday]);

  // Memoized Expanded Day activities & tasks
  const activeDayActs = useMemo(() => {
    return getActivitiesForDate(activities, effectiveExpandedDay)
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
  }, [activities, effectiveExpandedDay]);

  const activeDayTasks = useMemo(() => {
    return tasks.filter(t => t.scheduledDate === effectiveExpandedDay || t.dueDate === effectiveExpandedDay);
  }, [tasks, effectiveExpandedDay]);

  const activeDayNote = dayNotes.find(n => n.date === effectiveExpandedDay);
  const activeConflicts = useMemo(() => {
    return findActivityConflicts(activeDayActs);
  }, [activeDayActs]);

  // Stable callbacks for memoized timeline bubbles
  const handleOpenModal = useCallback((act: Activity) => {
    openActivityModal(act);
  }, [openActivityModal]);

  const handleToggleComplete = useCallback((id: string, date: string) => {
    toggleActivityComplete(id, date);
  }, [toggleActivityComplete]);

  const handleHoverActivity = useCallback((info: { activity: Activity; x: number; y: number } | null) => {
    setHoveredActivity(info);
  }, []);

  const handleSelectAndExpand = useCallback((dateStr: string) => {
    setSelectedDate(dateStr);
    setExpandedDay(expandedDay === dateStr ? null : dateStr);
  }, [expandedDay, setSelectedDate, setExpandedDay]);

  const handleTimelineClick = (date: string, e: React.MouseEvent<HTMLDivElement>) => {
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

  const handleQuickTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTaskTitle.trim()) return;
    await quickAddTask(quickTaskTitle, effectiveExpandedDay);
    setQuickTaskTitle('');
  };

  const handleSaveNotes = async () => {
    await saveDayNote({
      date: effectiveExpandedDay,
      dayType: activeDayNote?.dayType,
      notes: dayNoteText,
      highlight: dayHighlightText,
    });
    setIsEditingNote(false);
  };

  return (
    <div className="o2-board rounded-[36px] p-4 sm:p-7 md:p-9 pb-24 md:pb-9 space-y-6 sm:space-y-8 relative">
      {/* Floating Popover on Hover (Smart Readability: Never truncate on inspect) */}
      {hoveredActivity && (() => {
        const act = hoveredActivity.activity;
        const rec = getRecommendedSticker(act.category, act.isUrgent, act.isStandingRoutine);
        const shape = act.stickerShape || rec.shape;
        const color = act.stickerColor || rec.colorId;
        const icon = act.stickerIcon || rec.iconKey;

        return (
          <div
            className="fixed z-50 pointer-events-none transform -translate-x-1/2 -translate-y-full mb-3 w-72 p-3.5 rounded-3xl bg-stone-900/95 text-white border border-white/30 shadow-2xl backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-100"
            style={{ left: hoveredActivity.x, top: hoveredActivity.y }}
          >
            <div className="flex items-start gap-3">
              <ChunkySticker shape={shape} colorId={color} icon={icon} size="md" tilt={-4} glow />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1 text-[10px] font-mono uppercase text-amber-300 font-bold">
                  <span>{act.category}</span>
                  <span>{act.startTime}–{act.endTime}</span>
                </div>
                <div className="font-bold text-sm leading-snug mt-0.5 text-white">
                  {act.title}
                </div>
              </div>
            </div>

            {/* Mechanics Tags */}
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              {act.isUrgent && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-rose-500/30 border border-rose-500 text-rose-300 animate-pulse">
                  <Flame className="w-2.5 h-2.5" /> URGENT EVENT
                </span>
              )}
              {act.isStandingRoutine && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-amber-400/20 border-dashed border border-amber-300 text-amber-200">
                  <Repeat className="w-2.5 h-2.5" /> STANDING ROUTINE
                </span>
              )}
            </div>

            {act.description && (
              <p className="text-[11px] text-stone-300 mt-2 leading-relaxed">
                {act.description}
              </p>
            )}

            <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-stone-400 font-mono">
              <span>Duration: {formatDuration(act.plannedDurationMinutes)}</span>
              <span className={act.completed ? 'text-teal-400 font-bold' : 'text-stone-400'}>
                {act.completed ? '✓ Completed' : 'Pending'}
              </span>
            </div>
          </div>
        );
      })()}

      {/* 1. P58 2-TONE BENTO HEADER: Warm Alabaster Contrast Card + Warm Smoked Glass Spec Grid */}
      <div className="flex flex-col lg:flex-row lg:items-stretch justify-between gap-5 pb-6 border-b border-[#C8B3A0]/60 dark:border-white/10">
        {/* Left: P58 Alabaster Stone Contrast Card or Warm Smoked Glass Card (Toggleable) */}
        {headerCardStyle === 'alabaster' ? (
          <div className="p58-alabaster-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between shrink-0 shadow-md border border-[#C8B3A0] relative group min-w-[210px] sm:min-w-[250px]">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#524339]">
                WEEK_INDEX
              </span>
              <button
                onClick={() => setHeaderCardStyle('smoked')}
                title="Switch to warm smoked glass style"
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1E1916] text-[#FAF6F2] hover:bg-[#332B26] text-[9px] font-mono font-bold tracking-wider transition-all shadow-xs"
              >
                <Sparkles className="w-2.5 h-2.5 text-amber-300" />
                <span>P58 STONE</span>
              </button>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between gap-4">
              <span className="text-6xl sm:text-7xl font-black tracking-tighter text-[#181310] leading-none">
                {String(weekNumber).padStart(2, '0')}
              </span>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#524339] font-extrabold">
                P58_CAL
              </span>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl p-5 sm:p-6 flex flex-col justify-between shrink-0 bg-[#FAF6F2] dark:bg-white/[0.04] border border-[#C8B3A0] dark:border-white/15 shadow-md backdrop-blur-md relative group min-w-[210px] sm:min-w-[250px]">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#524339] dark:text-stone-300">
                WEEK_INDEX
              </span>
              <button
                onClick={() => setHeaderCardStyle('alabaster')}
                title="Switch to P58 Alabaster contrast card"
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1E1916] text-[#FAF6F2] hover:bg-[#332B26] dark:bg-white/15 dark:text-white dark:hover:bg-white/20 text-[9px] font-mono font-bold tracking-wider transition-all border border-[#3A302A] dark:border-white/20"
              >
                <Sparkles className="w-2.5 h-2.5 text-amber-400 dark:text-amber-300" />
                <span>SMOKED GLASS</span>
              </button>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between gap-4">
              <span className="text-6xl sm:text-7xl font-black tracking-tighter text-[#181310] dark:text-white leading-none">
                {String(weekNumber).padStart(2, '0')}
              </span>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#524339] dark:text-stone-300 font-extrabold">
                P58_CAL
              </span>
            </div>
          </div>
        )}

        {/* Center: Warm Smoked Glass Spec Grid (High-Contrast Warm Ivory Card in Light Mode) */}
        <div className="flex-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-3xl bg-[#FAF6F2] dark:bg-white/[0.03] border border-[#C8B3A0] dark:border-white/10 shadow-md backdrop-blur-md">
          {/* Two Columns of Micro Specs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-wider leading-relaxed">
            <div>
              <span className="text-[#524339] dark:text-stone-300 block font-bold text-[9px]">SPAN</span>
              <span className="font-extrabold text-[#181310] dark:text-white">
                {formatWeekRange(currentWeekMonday)}
              </span>
            </div>
            <div>
              <span className="text-[#524339] dark:text-stone-300 block font-bold text-[9px]">EXECUTION</span>
              <span className="font-extrabold text-[#181310] dark:text-white">
                {completedCount}/{weekActivities.length} ACTS (
                {weekActivities.length > 0
                  ? Math.round((completedCount / weekActivities.length) * 100)
                  : 0}
                %)
              </span>
            </div>
            <div>
              <span className="text-[#524339] dark:text-stone-300 block font-bold text-[9px]">PLANNED_LOAD</span>
              <span className="font-bold text-[#181310] dark:text-stone-200">
                {formatDuration(plannedMinutes)}
              </span>
            </div>
            <div>
              <span className="text-[#524339] dark:text-stone-300 block font-bold text-[9px]">RECORDED_TIME</span>
              <span className="font-bold text-[#181310] dark:text-stone-200">
                {formatDuration(loggedMinutes)}
              </span>
            </div>
          </div>

          {/* Right: Week navigation capsules + Connected O2 Button */}
          <div className="flex flex-wrap items-center gap-2.5 self-end sm:self-center">
            {/* Glass capsule week navigation */}
            <div className="flex items-center gap-1 p-1 rounded-full bg-[#EFE7DE] dark:bg-stone-800/80 border border-[#C8B3A0] dark:border-white/10 shadow-xs backdrop-blur-md">
              <button
                onClick={goToPrevWeek}
                title="Previous Week"
                className="p-1.5 text-[#181310] dark:text-stone-200 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={goToCurrentWeek}
                className="px-3 py-1 text-xs font-mono font-bold uppercase tracking-wider text-[#181310] dark:text-white hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-all"
              >
                Current Week
              </button>
              <button
                onClick={goToNextWeek}
                title="Next Week"
                className="p-1.5 text-[#181310] dark:text-stone-200 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* O2-style Connected Dark Pill + Circle Button */}
            <div className="inline-flex items-center bg-[#1E1916] dark:bg-stone-950 text-[#FAF6F2] dark:text-white rounded-full p-1 shadow-lg hover:shadow-xl transition-all group border border-[#3A302A] dark:border-white/10">
              <button
                onClick={() => openActivityModal()}
                className="px-3.5 py-1 text-xs font-bold tracking-tight text-[#FAF6F2] dark:text-white hover:opacity-90 transition-opacity"
              >
                Add Activity
              </button>
              <button
                onClick={() => openActivityModal()}
                className="w-6 h-6 rounded-full bg-stone-800 dark:bg-white text-[#F7EFE8] dark:text-stone-950 flex items-center justify-center group-hover:rotate-90 transition-transform"
                title="Schedule activity"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. SHARED TIME RULER (Desktop wide header + Mobile touch swipe hint) */}
      <div className="bg-white/60 dark:bg-stone-800/60 rounded-2xl border border-white/50 dark:border-white/10 px-4 py-2 shadow-xs">
        <div className="hidden md:flex items-center">
          <div className="w-48 sm:w-56 shrink-0 pr-4 font-mono text-[10px] font-bold uppercase tracking-widest text-stone-600 dark:text-stone-300">
            DAY_ARCHIVE // 01–07
          </div>
          <div className="relative flex-1 h-5 overflow-visible select-none px-2">
            {hourMarkers.map((hour) => {
              const leftPercent = ((hour * 60 - startMinute) / totalMinutes) * 100;
              return (
                <div
                  key={hour}
                  className="absolute transform -translate-x-1/2 flex flex-col items-center"
                  style={{ left: `${leftPercent}%` }}
                >
                  <span className="font-mono text-[10px] font-bold text-stone-600 dark:text-stone-300">
                    {String(hour).padStart(2, '0')}:00
                  </span>
                  <div className="w-[1.5px] h-1.5 bg-stone-400 dark:bg-stone-500 mt-0.5" />
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile Touch Swipe Indicator (< 768px) */}
        <div className="flex md:hidden items-center justify-between font-mono text-[10px] font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
          <span>DAY_ARCHIVE // 01–07</span>
          <span className="text-cyan-600 dark:text-cyan-300">
            ↔ SWIPE TIMELINE (07:00 – 21:00)
          </span>
        </div>
      </div>

      {/* 3. TACTILE FOLDER-STACK WEEK VIEW (7 Stepped Days) */}
      <div className="space-y-3">
        {daysLayoutData.map(({ dateStr, index, dayActs, layoutItems, timelineHeight }) => {
          const { dayName, dayNumber, isToday } = formatDayHeader(dateStr);
          const isExpanded = effectiveExpandedDay === dateStr;

          const noteRecord = dayNotes.find(n => n.date === dateStr);
          const dayType =
            noteRecord?.dayType ||
            (dayName === 'Sunday'
              ? 'REST & COMMUNITY'
              : dayName === 'Saturday'
              ? 'PROJECT SPRINT'
              : 'UNIVERSITY & STUDY');

          return (
            <DayFolderRow
              key={dateStr}
              dateStr={dateStr}
              index={index}
              dayName={dayName}
              dayNumber={dayNumber}
              isToday={isToday}
              dayType={dayType}
              dayActs={dayActs}
              timelineHeight={timelineHeight}
              isExpanded={isExpanded}
              hourMarkers={hourMarkers}
              startMinute={startMinute}
              totalMinutes={totalMinutes}
              nowLeftPercent={nowLeftPercent}
              onSelectAndExpand={handleSelectAndExpand}
              onTimelineClick={handleTimelineClick}
              activeConflicts={activeConflicts}
              activeDayActs={activeDayActs}
              activeDayTasks={activeDayTasks}
              activeDayNote={activeDayNote}
              isEditingNote={isEditingNote}
              setIsEditingNote={setIsEditingNote}
              dayNoteText={dayNoteText}
              setDayNoteText={setDayNoteText}
              dayHighlightText={dayHighlightText}
              setDayHighlightText={setDayHighlightText}
              onSaveNotes={handleSaveNotes}
              quickTaskTitle={quickTaskTitle}
              setQuickTaskTitle={setQuickTaskTitle}
              onQuickTask={handleQuickTask}
              onOpenActivityModal={openActivityModal}
              onOpenTaskModal={openTaskModal}
              onToggleActivityComplete={toggleActivityComplete}
              onToggleTaskStatus={toggleTaskStatus}
              onDeleteActivity={deleteActivity}
              onDeleteTask={deleteTask}
              setRoutineToDelete={setRoutineToDelete}
            >
              {layoutItems.map(({ activity, leftPercent, widthPercent, lane }) => (
                <TimelineActivityBubble
                  key={activity.id}
                  activity={activity}
                  leftPercent={leftPercent}
                  widthPercent={widthPercent}
                  lane={lane}
                  dateStr={dateStr}
                  onOpenModal={handleOpenModal}
                  onToggleComplete={handleToggleComplete}
                  onHover={handleHoverActivity}
                />
              ))}
            </DayFolderRow>
          );
        })}
      </div>

      {/* Standing Routine Single-Week Override vs Permanent Delete Dialog */}
      {routineToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-3xl bg-stone-900/95 border border-white/20 p-6 text-white shadow-2xl space-y-4 backdrop-blur-2xl">
            <div className="flex items-center gap-3">
              <ChunkySticker shape="blob-wave" colorId="butter" icon="coffee-cup" size="md" />
              <div>
                <h4 className="font-bold text-base text-white">Standing Routine Management</h4>
                <p className="text-xs text-amber-300 font-mono">"{routineToDelete.activity.title}"</p>
              </div>
            </div>

            <p className="text-xs text-stone-300 leading-relaxed">
              This activity is configured as a perpetual standing routine. How would you like to handle this deletion?
            </p>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={async () => {
                  await deleteActivity(routineToDelete.activity.id, routineToDelete.targetDate);
                  setRoutineToDelete(null);
                }}
                className="w-full p-3.5 text-xs font-bold rounded-2xl bg-white/10 hover:bg-white/15 text-white border border-white/15 transition-all text-left flex items-center justify-between group"
              >
                <div>
                  <span className="block font-bold">Skip This Week Only ({routineToDelete.targetDate})</span>
                  <span className="text-[11px] text-stone-400 font-normal">
                    Removes from this week without disrupting other weeks
                  </span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-amber-300 uppercase tracking-widest shrink-0">
                  OVERRIDE
                </span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  await deleteActivity(routineToDelete.activity.id);
                  setRoutineToDelete(null);
                }}
                className="w-full p-3.5 text-xs font-bold rounded-2xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border border-rose-500/30 transition-all text-left flex items-center justify-between group"
              >
                <div>
                  <span className="block font-bold text-rose-300">Delete Permanent Routine</span>
                  <span className="text-[11px] text-stone-400 font-normal">
                    Permanently removes this routine from all past and future weeks
                  </span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/30 text-rose-200 uppercase tracking-widest shrink-0">
                  ALL WEEKS
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRoutineToDelete(null)}
                className="w-full py-2.5 text-xs font-semibold rounded-xl text-stone-400 hover:text-white transition-colors text-center"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
