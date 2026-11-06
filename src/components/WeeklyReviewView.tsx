import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useDaymark } from '../context/DaymarkContext';
import { formatDuration, formatWeekRange, getDaysOfWeek, shiftWeek, shiftDate } from '../utils/dateUtils';
import { WeeklyReview, Task, WeekVibeKey, BackingShape } from '../types';
import { ChunkySticker } from './ChunkySticker';
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Save,
  Zap,
  Calendar,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

interface WeekVibeOption {
  id: WeekVibeKey;
  label: string;
  emoji: string;
  stickerIcon: string;
  stickerColor: string;
  stickerShape: BackingShape;
  glowClass: string;
  activeClass: string;
}

const WEEK_VIBES: WeekVibeOption[] = [
  {
    id: 'momentum',
    label: 'High Momentum',
    emoji: '🚀',
    stickerIcon: 'rocket',
    stickerColor: 'sky',
    stickerShape: 'starburst',
    glowClass: 'from-cyan-500/20 to-blue-500/20 text-cyan-700 dark:text-cyan-200',
    activeClass: 'border-cyan-500 bg-cyan-500/20 text-cyan-900 dark:text-cyan-100 ring-2 ring-cyan-400/40 shadow-md',
  },
  {
    id: 'cadence',
    label: 'Steady Cadence',
    emoji: '⚡',
    stickerIcon: 'lightning',
    stickerColor: 'peach',
    stickerShape: 'squircle',
    glowClass: 'from-amber-500/20 to-yellow-500/20 text-amber-800 dark:text-amber-200',
    activeClass: 'border-amber-500 bg-amber-500/20 text-amber-950 dark:text-amber-100 ring-2 ring-amber-400/40 shadow-md',
  },
  {
    id: 'grind',
    label: 'Intense Grind',
    emoji: '🔥',
    stickerIcon: 'flame',
    stickerColor: 'coral',
    stickerShape: 'blob-scalloped',
    glowClass: 'from-rose-500/20 to-orange-500/20 text-rose-800 dark:text-rose-200',
    activeClass: 'border-rose-500 bg-rose-500/20 text-rose-950 dark:text-rose-100 ring-2 ring-rose-400/40 shadow-md',
  },
  {
    id: 'reset',
    label: 'Rest & Reset',
    emoji: '🌿',
    stickerIcon: 'sprout-plant',
    stickerColor: 'mint',
    stickerShape: 'blob-round',
    glowClass: 'from-emerald-500/20 to-teal-500/20 text-emerald-800 dark:text-emerald-200',
    activeClass: 'border-emerald-500 bg-emerald-500/20 text-emerald-950 dark:text-emerald-100 ring-2 ring-emerald-400/40 shadow-md',
  },
];

interface WeeklySummaryHeaderProps {
  vibe?: WeekVibeKey;
  onSelectVibe: (vibe: WeekVibeKey) => void;
  plannedMinutes: number;
  actualMinutes: number;
  completedActivitiesCount: number;
  totalActivitiesCount: number;
  completedTasksCount: number;
  totalTasksCount: number;
  habitLogsCount: number;
  habitRatePercent: number;
}

/**
 * WeeklySummaryHeader is memoized to guarantee 60 FPS performance.
 * Rendering the 11 ChunkySticker SVGs will never be re-triggered while
 * the user is typing into retrospective notes or priority inputs.
 */
const WeeklySummaryHeader: React.FC<WeeklySummaryHeaderProps> = React.memo(({
  vibe,
  onSelectVibe,
  plannedMinutes,
  actualMinutes,
  completedActivitiesCount,
  totalActivitiesCount,
  completedTasksCount,
  totalTasksCount,
  habitLogsCount,
  habitRatePercent,
}) => {
  return (
    <div className="space-y-4">
      {/* Week Vibe / Energy Selector Banner */}
      <div className="p-4 sm:p-5 rounded-3xl border border-[#8C705B]/25 dark:border-white/12 bg-[#FAF6F2] dark:bg-[#1a1918]/90 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 shrink-0">
          <Sparkles className="w-4 h-4 text-[#C25E2E] dark:text-amber-400" />
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#1A1614] dark:text-white block">
              WEEK VIBE & ENERGY STAMP
            </span>
            <span className="text-[11px] text-[#5C4D42] dark:text-stone-400">
              Stamp how this week felt to track subjective rhythm over time
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {WEEK_VIBES.map((v) => {
            const isSelected = vibe === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => onSelectVibe(v.id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-2xl border text-xs font-bold transition-all transform hover:scale-[1.02] active:scale-[0.98] ${
                  isSelected
                    ? v.activeClass
                    : 'border-[#8C705B]/20 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] text-[#1A1614] dark:text-stone-300 hover:border-[#8C705B]/40 dark:hover:border-white/20 hover:bg-white dark:hover:bg-white/[0.08]'
                }`}
              >
                <ChunkySticker
                  shape={v.stickerShape}
                  colorId={v.stickerColor}
                  icon={v.stickerIcon}
                  size={24}
                  tilt={isSelected ? -3 : 0}
                />
                <span className="truncate">{v.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 Execution Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Scheduled Time */}
        <div className="p-4 sm:p-5 rounded-3xl border border-[#C8B3A0] dark:border-white/12 bg-[#FAF6F2] dark:bg-[#1a1918]/90 bg-gradient-to-br from-indigo-500/10 via-transparent to-sky-500/10 shadow-sm flex items-start justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#5C4D42] dark:text-stone-400 block font-mono">
              Scheduled Time
            </span>
            <span className="font-mono font-black text-2xl text-[#1A1614] dark:text-white block mt-1.5">
              {formatDuration(plannedMinutes)}
            </span>
            <span className="text-[11px] text-[#6B5A4E] dark:text-stone-400 font-mono font-semibold block mt-1">
              Logged: {formatDuration(actualMinutes)}
            </span>
          </div>
          <ChunkySticker
            shape="blob-round"
            colorId="sky"
            icon="hourglass"
            size={32}
            tilt={-4}
          />
        </div>

        {/* Card 2: Activities Completed */}
        <div className="p-4 sm:p-5 rounded-3xl border border-[#C8B3A0] dark:border-white/12 bg-[#FAF6F2] dark:bg-[#1a1918]/90 bg-gradient-to-br from-emerald-500/10 via-transparent to-teal-500/10 shadow-sm flex items-start justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#5C4D42] dark:text-stone-400 block font-mono">
              Activities Completed
            </span>
            <span className="font-mono font-black text-2xl text-[#1A1614] dark:text-white block mt-1.5">
              {completedActivitiesCount} / {totalActivitiesCount}
            </span>
            <span className="text-[11px] text-teal-700 dark:text-teal-300 font-semibold block mt-1 font-mono">
              {totalActivitiesCount > 0
                ? `${Math.round((completedActivitiesCount / totalActivitiesCount) * 100)}% execution`
                : 'No scheduled blocks'}
            </span>
          </div>
          <ChunkySticker
            shape="blob-scalloped"
            colorId="mint"
            icon="check"
            size={32}
            tilt={3}
          />
        </div>

        {/* Card 3: Scheduled Tasks */}
        <div className="p-4 sm:p-5 rounded-3xl border border-[#C8B3A0] dark:border-white/12 bg-[#FAF6F2] dark:bg-[#1a1918]/90 bg-gradient-to-br from-purple-500/10 via-transparent to-indigo-500/10 shadow-sm flex items-start justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#5C4D42] dark:text-stone-400 block font-mono">
              Scheduled Tasks
            </span>
            <span className="font-mono font-black text-2xl text-[#1A1614] dark:text-white block mt-1.5">
              {completedTasksCount} / {totalTasksCount}
            </span>
            <span className="text-[11px] text-indigo-700 dark:text-sky-300 font-semibold block mt-1 font-mono">
              {totalTasksCount > 0
                ? `${Math.round((completedTasksCount / totalTasksCount) * 100)}% checklist done`
                : 'No scheduled tasks'}
            </span>
          </div>
          <ChunkySticker
            shape="squircle"
            colorId="lavender"
            icon="target"
            size={32}
            tilt={-3}
          />
        </div>

        {/* Card 4: Habit Consistency */}
        <div className="p-4 sm:p-5 rounded-3xl border border-[#C8B3A0] dark:border-white/12 bg-[#FAF6F2] dark:bg-[#1a1918]/90 bg-gradient-to-br from-amber-500/10 via-transparent to-rose-500/10 shadow-sm flex items-start justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#5C4D42] dark:text-stone-400 block font-mono">
              Habit Consistency
            </span>
            <span className="font-mono font-black text-2xl text-[#1A1614] dark:text-white block mt-1.5">
              {habitLogsCount} logs
            </span>
            <span className="text-[11px] text-amber-700 dark:text-amber-300 font-semibold block mt-1 font-mono">
              {habitRatePercent}% weekly rhythm
            </span>
          </div>
          <ChunkySticker
            shape="starburst"
            colorId="peach"
            icon="sparkle"
            size={32}
            tilt={4}
          />
        </div>
      </div>
    </div>
  );
});

export const WeeklyReviewView: React.FC = () => {
  const {
    currentWeekMonday,
    activities,
    tasks,
    habits,
    habitLogs,
    weeklyReviews,
    saveWeeklyReview,
    saveTask,
    openActivityModal,
  } = useDaymark();

  const [reviewWeekStart, setReviewWeekStart] = useState<string>(currentWeekMonday);
  const [vibe, setVibe] = useState<WeekVibeKey | undefined>(undefined);
  const [whatWorked, setWhatWorked] = useState('');
  const [whatDidntWork, setWhatDidntWork] = useState('');
  const [lessonsLearned, setLessonsLearned] = useState('');
  const [priorities, setPriorities] = useState<string[]>(['', '', '']);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [addedTasksIndices, setAddedTasksIndices] = useState<number[]>([]);

  useEffect(() => {
    const existing = weeklyReviews.find(r => r.weekStart === reviewWeekStart);
    if (existing) {
      setVibe(existing.vibe);
      setWhatWorked(existing.whatWorked || '');
      setWhatDidntWork(existing.whatDidntWork || '');
      setLessonsLearned(existing.lessonsLearned || '');
      const existingPriorities = existing.nextWeekPriorities || [];
      setPriorities([
        existingPriorities[0] || '',
        existingPriorities[1] || '',
        existingPriorities[2] || '',
      ]);
    } else {
      setVibe(undefined);
      setWhatWorked('');
      setWhatDidntWork('');
      setLessonsLearned('');
      setPriorities(['', '', '']);
    }
    setSaveStatus(null);
  }, [reviewWeekStart, weeklyReviews]);

  // Metric calculations memoized by week
  const metrics = useMemo(() => {
    const weekDates = getDaysOfWeek(reviewWeekStart);
    const weekActivities = activities.filter(a => weekDates.includes(a.date) && !a.cancelled);
    const completedActivities = weekActivities.filter(a => a.completed);
    const plannedMinutes = weekActivities.reduce((acc, a) => acc + (a.plannedDurationMinutes || 0), 0);
    const actualMinutes = completedActivities.reduce(
      (acc, a) => acc + (a.actualDurationMinutes || a.plannedDurationMinutes || 0),
      0
    );

    const weekTasks = tasks.filter(t => t.scheduledDate && weekDates.includes(t.scheduledDate));
    const completedTasks = weekTasks.filter(t => t.status === 'done');

    const habitLogsThisWeek = habitLogs.filter(hl => weekDates.includes(hl.date) && hl.completed);
    const totalPossibleHabitLogs = habits.length * 7;
    const habitRatePercent =
      totalPossibleHabitLogs > 0 ? Math.round((habitLogsThisWeek.length / totalPossibleHabitLogs) * 100) : 0;

    return {
      plannedMinutes,
      actualMinutes,
      completedActivitiesCount: completedActivities.length,
      totalActivitiesCount: weekActivities.length,
      completedTasksCount: completedTasks.length,
      totalTasksCount: weekTasks.length,
      habitLogsCount: habitLogsThisWeek.length,
      habitRatePercent,
    };
  }, [reviewWeekStart, activities, tasks, habits, habitLogs]);

  const handleSelectVibe = useCallback((selectedVibe: WeekVibeKey) => {
    setVibe(prev => (prev === selectedVibe ? undefined : selectedVibe));
  }, []);

  const handleSave = async () => {
    const reviewPayload: WeeklyReview = {
      weekStart: reviewWeekStart,
      vibe,
      whatWorked: whatWorked.trim() || undefined,
      whatDidntWork: whatDidntWork.trim() || undefined,
      lessonsLearned: lessonsLearned.trim() || undefined,
      nextWeekPriorities: priorities.map(p => p.trim()).filter(Boolean),
      completedAt: new Date().toISOString(),
    };

    await saveWeeklyReview(reviewPayload);
    setSaveStatus('Weekly review securely archived in local storage.');
    setTimeout(() => setSaveStatus(null), 3500);
  };

  const handlePriorityChange = (index: number, value: string) => {
    setPriorities(prev => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
  };

  const handlePushPriorityToTask = async (priorityText: string, index: number) => {
    if (!priorityText.trim()) return;
    const targetDueDate = shiftDate(reviewWeekStart, 7);
    const newTask: Task = {
      id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      title: priorityText.trim(),
      priority: 'high',
      category: 'Personal',
      status: 'todo',
      dueDate: targetDueDate,
      scheduledDate: targetDueDate,
      subtasks: [],
      createdAt: new Date().toISOString(),
      stickerShape: 'starburst',
      stickerColor: 'cyan',
      stickerIcon: 'target',
      stickerAccentColor: '#38BDF8',
    };
    await saveTask(newTask);
    setAddedTasksIndices(prev => (prev.includes(index) ? prev : [...prev, index]));
  };

  const handleSchedulePriority = (priorityText: string) => {
    if (!priorityText.trim()) return;
    const nextWeekMonday = shiftDate(reviewWeekStart, 7);
    openActivityModal({
      title: priorityText.trim(),
      date: nextWeekMonday,
      startTime: '09:00',
      endTime: '10:00',
      category: 'University',
    });
  };

  const activeVibeDef = WEEK_VIBES.find(v => v.id === vibe);

  return (
    <div className="space-y-7">
      {/* 1. Header Bar: Title, Date Navigator & Active Vibe Stamp */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-5 border-b border-[#8C705B]/20 dark:border-white/10 gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1A1614] dark:text-white">
              Weekly Review & Reflection
            </h2>
            {activeVibeDef && (
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold border ${activeVibeDef.activeClass} animate-in fade-in zoom-in-95`}>
                <span>{activeVibeDef.emoji}</span>
                <span>{activeVibeDef.label.toUpperCase()}</span>
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[#5C4D42] dark:text-stone-300 mt-1">
            Grounded factual summary, tactical retrospective bento cards, and 1-click execution bridges.
          </p>
        </div>

        {/* Week Switcher Capsule */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <div className="flex items-center gap-1.5 p-1 rounded-full bg-[#EAD9C9]/85 dark:bg-stone-800/80 border border-[#8C705B]/25 dark:border-white/10 shadow-xs">
            <button
              onClick={() => setReviewWeekStart(shiftWeek(reviewWeekStart, -1))}
              title="Previous Week"
              className="p-1.5 text-[#1A1614] dark:text-stone-200 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold px-3 text-[#1A1614] dark:text-white font-mono">
              {formatWeekRange(reviewWeekStart)}
            </span>
            <button
              onClick={() => setReviewWeekStart(shiftWeek(reviewWeekStart, 1))}
              title="Next Week"
              className="p-1.5 text-[#1A1614] dark:text-stone-200 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Bento Header Bar: Execution Summary + Week Vibe Selector (MEMOIZED) */}
      <WeeklySummaryHeader
        vibe={vibe}
        onSelectVibe={handleSelectVibe}
        plannedMinutes={metrics.plannedMinutes}
        actualMinutes={metrics.actualMinutes}
        completedActivitiesCount={metrics.completedActivitiesCount}
        totalActivitiesCount={metrics.totalActivitiesCount}
        completedTasksCount={metrics.completedTasksCount}
        totalTasksCount={metrics.totalTasksCount}
        habitLogsCount={metrics.habitLogsCount}
        habitRatePercent={metrics.habitRatePercent}
      />

      {/* 3. Responsive 3-Column Bento Reflection Grid (Zero blur overhead for 60 FPS typing) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#1A1614] dark:text-white">
            RETROSPECTIVE ANALYSIS // 3-CARD BENTO GRID
          </span>
          <span className="text-[11px] text-[#5C4D42] dark:text-stone-400">
            Answers are archived with the Monday stamp
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Card 1: Wins & Momentum */}
          <div className="p-5 sm:p-6 rounded-3xl border border-emerald-500/30 dark:border-emerald-500/25 bg-[#FAF6F2] dark:bg-[#1a1918]/95 bg-gradient-to-br from-emerald-500/10 via-transparent to-teal-500/10 shadow-lg flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <ChunkySticker
                    shape="blob-round"
                    colorId="mint"
                    icon="trophy"
                    size={30}
                    tilt={-4}
                  />
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-emerald-950 dark:text-emerald-200">
                      🏆 Wins & Momentum
                    </h3>
                    <p className="text-[11px] text-[#5C4D42] dark:text-stone-300 font-medium">
                      What went well this week?
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-[#6B5A4E] dark:text-stone-400 italic">
                Focused study blocks, energy management, shift balance, completed milestones.
              </p>
            </div>

            <textarea
              value={whatWorked}
              onChange={e => setWhatWorked(e.target.value)}
              placeholder="e.g. Morning faith habit and early 07:30 start kept the days structured. Horizontal timeline made shift overlaps visible immediately..."
              rows={6}
              className="w-full text-xs p-3.5 rounded-2xl border border-emerald-500/20 dark:border-white/10 bg-white dark:bg-black/40 text-[#1A1614] dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 leading-relaxed font-sans"
            />
          </div>

          {/* Card 2: Friction & Bottlenecks */}
          <div className="p-5 sm:p-6 rounded-3xl border border-rose-500/30 dark:border-rose-500/25 bg-[#FAF6F2] dark:bg-[#1a1918]/95 bg-gradient-to-br from-rose-500/10 via-transparent to-orange-500/10 shadow-lg flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <ChunkySticker
                    shape="squircle"
                    colorId="coral"
                    icon="hourglass"
                    size={30}
                    tilt={3}
                  />
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-rose-950 dark:text-rose-200">
                      🚧 Friction & Bottlenecks
                    </h3>
                    <p className="text-[11px] text-[#5C4D42] dark:text-stone-300 font-medium">
                      What unfinished work occurred?
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-[#6B5A4E] dark:text-stone-400 italic">
                Late shifts, inadequate buffers, distraction triggers, overdue deadlines.
              </p>
            </div>

            <textarea
              value={whatDidntWork}
              onChange={e => setWhatDidntWork(e.target.value)}
              placeholder="e.g. Bookstore shift ran late on Wednesday; need a 15-minute buffer between campus lectures to avoid cognitive exhaustion..."
              rows={6}
              className="w-full text-xs p-3.5 rounded-2xl border border-rose-500/20 dark:border-white/10 bg-white dark:bg-black/40 text-[#1A1614] dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-rose-500/40 leading-relaxed font-sans"
            />
          </div>

          {/* Card 3: Systems & Adjustments */}
          <div className="p-5 sm:p-6 rounded-3xl border border-cyan-500/30 dark:border-cyan-500/25 bg-[#FAF6F2] dark:bg-[#1a1918]/95 bg-gradient-to-br from-cyan-500/10 via-transparent to-indigo-500/10 shadow-lg flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <ChunkySticker
                    shape="starburst"
                    colorId="sky"
                    icon="target"
                    size={30}
                    tilt={-3}
                  />
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-cyan-950 dark:text-cyan-200">
                      🧭 Systems & Adjustments
                    </h3>
                    <p className="text-[11px] text-[#5C4D42] dark:text-stone-300 font-medium">
                      Important lessons for future planning
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-[#6B5A4E] dark:text-stone-400 italic">
                Boundary shifts, study schedule adjustments, sleep schedule locks.
              </p>
            </div>

            <textarea
              value={lessonsLearned}
              onChange={e => setLessonsLearned(e.target.value)}
              placeholder="e.g. Schedule intense coding before lunch; leave Friday evenings completely open for rest and recovery..."
              rows={6}
              className="w-full text-xs p-3.5 rounded-2xl border border-cyan-500/20 dark:border-white/10 bg-white dark:bg-black/40 text-[#1A1614] dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 leading-relaxed font-sans"
            />
          </div>
        </div>
      </div>

      {/* 4. Actionable Bridge: Top 3 Priorities for Next Week */}
      <div className="p-5 sm:p-6 rounded-3xl border border-[#8C705B]/25 dark:border-white/12 bg-[#FAF6F2] dark:bg-[#1a1918]/90 shadow-lg space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#8C705B]/15 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <ChunkySticker
              shape="blob-round"
              colorId="lavender"
              icon="lightning"
              size={28}
              tilt={-3}
            />
            <div>
              <h3 className="font-black text-sm sm:text-base text-[#1A1614] dark:text-white">
                Top 3 Priorities for Next Week (1-Click Action Bridge)
              </h3>
              <p className="text-xs text-[#5C4D42] dark:text-stone-300">
                Bridge reflection directly into action: promote into high-priority tasks or time-block directly onto the timeline.
              </p>
            </div>
          </div>
          <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-400/30 self-start sm:self-auto">
            EXECUTION_BRIDGE
          </span>
        </div>

        <div className="space-y-3.5">
          {priorities.map((p, idx) => {
            const hasText = p.trim().length > 0;
            const isAdded = addedTasksIndices.includes(idx);

            return (
              <div
                key={idx}
                className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5 p-3 rounded-2xl border border-[#8C705B]/15 dark:border-white/10 bg-white/70 dark:bg-white/[0.03]"
              >
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <div className="w-7 h-7 rounded-full bg-[#231D1A] dark:bg-white text-[#F7EFE8] dark:text-stone-950 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                    0{idx + 1}
                  </div>
                  <input
                    type="text"
                    value={p}
                    onChange={e => handlePriorityChange(idx, e.target.value)}
                    placeholder={`Priority 0${idx + 1} (e.g. Complete and submit Distributed Systems Lab 3)...`}
                    className="flex-1 text-xs px-3.5 py-2.5 rounded-xl border border-[#8C705B]/20 dark:border-white/10 bg-white dark:bg-black/40 text-[#1A1614] dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-[#C25E2E]/40"
                  />
                </div>

                {/* Interactive Action Pills */}
                {hasText && (
                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    {/* 1-Click Push to Tasks */}
                    <button
                      type="button"
                      onClick={() => handlePushPriorityToTask(p, idx)}
                      className={`px-3 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-xs ${
                        isAdded
                          ? 'bg-emerald-500/25 border border-emerald-500 text-emerald-800 dark:text-emerald-200'
                          : 'bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-800 dark:text-emerald-300'
                      }`}
                      title="Create high-priority task in your active task inbox"
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                          <span>✓ Added to Tasks</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-3.5 h-3.5" />
                          <span>⚡ Push to Tasks</span>
                        </>
                      )}
                    </button>

                    {/* 1-Click Schedule on Timeline */}
                    <button
                      type="button"
                      onClick={() => handleSchedulePriority(p)}
                      className="px-3 py-2 rounded-xl text-xs font-mono font-bold bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-800 dark:text-cyan-300 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-xs"
                      title="Block time for this priority on next week's schedule"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>📅 Schedule</span>
                      <ArrowRight className="w-3 h-3 ml-0.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Save Bar with 2-Color Aurora Glass Gradient Button */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#8C705B]/15 dark:border-white/10">
          <div>
            {saveStatus ? (
              <span className="text-xs text-teal-700 dark:text-teal-300 font-bold flex items-center gap-2">
                <Check className="w-4 h-4 stroke-[3]" />
                {saveStatus}
              </span>
            ) : (
              <span className="text-[11px] text-[#5C4D42] dark:text-stone-400 font-medium">
                Saves retrospective insights, week vibe stamp, and top 3 priorities permanently on device.
              </span>
            )}
          </div>

          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 hover:from-indigo-600 hover:to-cyan-500 rounded-xl shadow-[0_4px_20px_rgba(99,102,241,0.35)] transition-all transform hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Weekly Review</span>
          </button>
        </div>
      </div>
    </div>
  );
};
