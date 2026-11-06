import React, { useState, useMemo } from 'react';
import { useDaymark } from '../context/DaymarkContext';
import { Habit, HabitThemeColor, BackingShape } from '../types';
import { formatDayHeader, getTodayDateString, shiftDate } from '../utils/dateUtils';
import { ChunkySticker } from './ChunkySticker';
import { StickerCustomizerPanel } from './StickerCustomizerPanel';
import { getRecommendedSticker } from '../utils/stickerEngine';
import {
  Plus,
  Check,
  Trash2,
  Sliders,
  TrendingUp,
  X,
  Sparkles,
} from 'lucide-react';

export const HABIT_THEMES: Record<
  HabitThemeColor,
  {
    name: string;
    primaryHex: string;
    gradientClass: string;
    borderClass: string;
    textClass: string;
    bgSubtleClass: string;
    glowHex: string;
  }
> = {
  emerald: {
    name: 'Emerald Mint',
    primaryHex: '#34D399',
    gradientClass: 'bg-gradient-to-br from-emerald-400 to-teal-500 text-stone-950 shadow-[0_0_12px_rgba(52,211,153,0.4)]',
    borderClass: 'border-emerald-400/40',
    textClass: 'text-emerald-300',
    bgSubtleClass: 'bg-emerald-500/15',
    glowHex: 'rgba(52,211,153,0.5)',
  },
  cyan: {
    name: 'Ocean Cyan',
    primaryHex: '#22D3EE',
    gradientClass: 'bg-gradient-to-br from-cyan-400 to-sky-500 text-stone-950 shadow-[0_0_12px_rgba(34,211,238,0.4)]',
    borderClass: 'border-cyan-400/40',
    textClass: 'text-cyan-300',
    bgSubtleClass: 'bg-cyan-500/15',
    glowHex: 'rgba(34,211,238,0.5)',
  },
  violet: {
    name: 'Electric Violet',
    primaryHex: '#A78BFA',
    gradientClass: 'bg-gradient-to-br from-violet-400 to-purple-500 text-white shadow-[0_0_12px_rgba(167,139,250,0.4)]',
    borderClass: 'border-violet-400/40',
    textClass: 'text-violet-300',
    bgSubtleClass: 'bg-violet-500/15',
    glowHex: 'rgba(167,139,250,0.5)',
  },
  rose: {
    name: 'Coral Rose',
    primaryHex: '#FB7185',
    gradientClass: 'bg-gradient-to-br from-rose-400 to-pink-500 text-white shadow-[0_0_12px_rgba(251,113,133,0.4)]',
    borderClass: 'border-rose-400/40',
    textClass: 'text-rose-300',
    bgSubtleClass: 'bg-rose-500/15',
    glowHex: 'rgba(251,113,133,0.5)',
  },
  indigo: {
    name: 'Sky Indigo',
    primaryHex: '#60A5FA',
    gradientClass: 'bg-gradient-to-br from-sky-400 to-indigo-500 text-white shadow-[0_0_12px_rgba(96,165,250,0.4)]',
    borderClass: 'border-indigo-400/40',
    textClass: 'text-indigo-300',
    bgSubtleClass: 'bg-indigo-500/15',
    glowHex: 'rgba(96,165,250,0.5)',
  },
  peach: {
    name: 'Warm Peach',
    primaryHex: '#FDBA74',
    gradientClass: 'bg-gradient-to-br from-amber-300 to-orange-400 text-stone-950 shadow-[0_0_12px_rgba(253,186,116,0.4)]',
    borderClass: 'border-orange-400/40',
    textClass: 'text-orange-300',
    bgSubtleClass: 'bg-orange-500/15',
    glowHex: 'rgba(253,186,116,0.5)',
  },
};

export const CANDY_PASTEL_SWATCHES = [
  { id: 'mint', name: 'Mint Pop', hex: '#86EFAC' },
  { id: 'sky', name: 'Sky Splash', hex: '#7DD3FC' },
  { id: 'lavender', name: 'Lilac Cloud', hex: '#D8B4FE' },
  { id: 'coral', name: 'Coral Punch', hex: '#FDA4AF' },
  { id: 'peach', name: 'Peach Fizz', hex: '#FDBA74' },
  { id: 'bubblegum', name: 'Bubblegum Rose', hex: '#F472B6' },
  { id: 'taro', name: 'Taro Mist', hex: '#C4B5FD' },
  { id: 'lime', name: 'Neon Lime', hex: '#BEF264' },
  { id: 'cyan', name: 'Cyan Breeze', hex: '#67E8F9' },
  { id: 'rose', name: 'Rose Petal', hex: '#FB7185' },
];

export const DIE_CUT_SHAPES: { id: BackingShape; label: string }[] = [
  { id: 'blob-round', label: 'Round' },
  { id: 'blob-tall', label: 'Tall' },
  { id: 'blob-scalloped', label: 'Scalloped' },
  { id: 'blob-wave', label: 'Wave' },
  { id: 'squircle', label: 'Squircle' },
  { id: 'pill', label: 'Pill' },
  { id: 'blob-organic', label: 'Organic' },
  { id: 'starburst', label: 'Starburst' },
];

const PRIMARY_GLYPHS = [
  'burger', 'coffee-cup', 'boba-drink', 'pizza-slice', 'bar-chart',
  'banknote', 'piggy-bank', 'credit-card', 'diamond', 'bullet-list',
  'pad-pencil', 'monitor', 'smartphone', 'headphones', 'camera',
  'clapperboard', 'rocket', 'lightning', 'trophy', 'target',
  'hourglass', 'dumbbell', 'heart-puffy', 'sprout-plant', 'book-open',
  'graduation-cap', 'feather', 'moon-star', 'sun-smile', 'bell-ding',
  'shield-badge', 'car', 'flame', 'sparkle', 'check'
];

export const HabitsView: React.FC = () => {
  const { habits, habitLogs, saveHabit, deleteHabit, toggleHabitLog } = useDaymark();

  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Health');
  const [frequency, setFrequency] = useState<Habit['frequency']>('daily');
  const [target, setTarget] = useState('');

  // Creation Sticker & Theme State
  const [newStickerShape, setNewStickerShape] = useState<BackingShape>('blob-round');
  const [newStickerColor, setNewStickerColor] = useState('mint');
  const [newStickerAccentColor, setNewStickerAccentColor] = useState('matching');
  const [newStickerIcon, setNewStickerIcon] = useState('dumbbell');
  const [newThemeColor, setNewThemeColor] = useState<HabitThemeColor>('emerald');
  const [showNewStickerPicker, setShowNewStickerPicker] = useState(false);

  // Quick edit popover state for on-card sticker/theme change
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);

  // Active hover day for the 14-day Consistency Wave Tooltip
  const [hoveredWaveIndex, setHoveredWaveIndex] = useState<number | null>(null);

  const today = getTodayDateString();

  // Last 14 days (chronological)
  const pastDays: string[] = useMemo(() => {
    const days: string[] = [];
    for (let i = 13; i >= 0; i--) {
      days.push(shiftDate(today, -i));
    }
    return days;
  }, [today]);

  // Compute daily completion rates for the 14-Day Consistency Wave
  const waveStats = useMemo(() => {
    return pastDays.map(date => {
      const { dayName, dayNumber } = formatDayHeader(date);
      const scheduledHabits = habits.filter(h => {
        if (h.frequency === 'daily') return true;
        if (h.frequency === 'weekdays') {
          const d = new Date(date).getDay();
          return d >= 1 && d <= 5;
        }
        return true;
      });

      const totalScheduled = scheduledHabits.length || habits.length || 1;
      const completedCount = scheduledHabits.filter(h => {
        const log = habitLogs.find(l => l.habitId === h.id && l.date === date);
        return !!log?.completed;
      }).length;

      const rate = Math.round((completedCount / totalScheduled) * 100);

      return {
        date,
        dayName,
        dayNumber,
        completedCount,
        totalScheduled,
        rate,
      };
    });
  }, [pastDays, habits, habitLogs]);

  // Generate SVG Bezier Path for the Consistency Wave
  const waveSvgData = useMemo(() => {
    const width = 800;
    const height = 120;
    const paddingX = 24;
    const paddingY = 20;

    const usableWidth = width - paddingX * 2;
    const usableHeight = height - paddingY * 2;

    const points = waveStats.map((stat, idx) => {
      const x = paddingX + (idx / (waveStats.length - 1)) * usableWidth;
      // y=0 is top (100% rate), y=usableHeight is bottom (0% rate)
      const y = paddingY + usableHeight - (stat.rate / 100) * usableHeight;
      return { x, y, stat, idx };
    });

    if (points.length < 2) return { pathD: '', areaD: '', points: [] };

    // Build smooth cubic Bezier path
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i === 0 ? 0 : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] || p2;

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }

    const areaD = `${d} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;

    return { pathD: d, areaD, points };
  }, [waveStats]);

  // Average 14-day completion rate
  const averageRate = useMemo(() => {
    if (waveStats.length === 0) return 0;
    const sum = waveStats.reduce((acc, curr) => acc + curr.rate, 0);
    return Math.round(sum / waveStats.length);
  }, [waveStats]);

  const handleCreateHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newHabit: Habit = {
      id: `habit_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      title: title.trim(),
      category,
      frequency,
      target: target.trim() || undefined,
      createdAt: today,
      stickerShape: newStickerShape,
      stickerColor: newStickerColor,
      stickerAccentColor: newStickerAccentColor,
      stickerIcon: newStickerIcon,
      themeColor: newThemeColor,
    };

    await saveHabit(newHabit);
    setTitle('');
    setTarget('');
    setShowAddForm(false);
  };

  const handleUpdateHabitCustomization = async (
    habit: Habit,
    updates: Partial<Pick<Habit, 'stickerShape' | 'stickerColor' | 'stickerAccentColor' | 'stickerIcon' | 'themeColor'>>
  ) => {
    await saveHabit({
      ...habit,
      ...updates,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header with Aurora 2-Color Gradient Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#8C705B]/20 dark:border-white/10 gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1A1614] dark:text-white">
              Habits & Daily Consistency
            </h2>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-400/30 font-bold">
              14-Day Matrix
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#5C4D42] dark:text-stone-400 mt-1">
            Grounded dated check-ins with soothing checkmark themes and zero arbitrary streak guilt.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-[#FAF6F2] bg-[#1E1916] hover:bg-[#332B26] border border-[#3A302A] dark:bg-gradient-to-r dark:from-indigo-500 dark:via-violet-500 dark:to-cyan-400 dark:hover:from-indigo-600 dark:hover:to-cyan-500 rounded-xl shadow-md transition-all transform hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>New Habit</span>
        </button>
      </div>

      {/* 14-DAY CONSISTENCY RHYTHM SYNTHESIZER (SMOOTH SVG BEZIER WAVE) */}
      <div className="relative p-5 rounded-3xl border border-[#C8B3A0] dark:border-white/12 bg-[#FAF6F2] dark:bg-[#1a1918]/90 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/15 dark:bg-cyan-400/20 text-[#8C4B23] dark:text-cyan-300 border border-[#C8B3A0] dark:border-cyan-400/30">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#8C4B23] dark:text-cyan-300 block">
                14-DAY CONSISTENCY RHYTHM SYNTHESIZER
              </span>
              <span className="text-[11px] text-[#524339] dark:text-stone-400">
                Daily completion trajectory across active routines
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-[10px] font-mono text-[#524339] dark:text-stone-400 uppercase block font-bold">14-Day Average</span>
              <span className="text-sm font-extrabold font-mono text-[#8C4B23] dark:text-cyan-300">{averageRate}% Done</span>
            </div>
          </div>
        </div>

        {/* SVG Bezier Wave Canvas */}
        <div className="relative w-full h-32 select-none">
          <svg
            viewBox="0 0 800 120"
            className="w-full h-full overflow-visible"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="waveGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.35" />
                <stop offset="60%" stopColor="#6366F1" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#6366F1" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="waveStroke" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#22D3EE" />
                <stop offset="50%" stopColor="#818CF8" />
                <stop offset="100%" stopColor="#C084FC" />
              </linearGradient>
            </defs>

            {/* Subtle grid guidelines */}
            <line x1="24" y1="20" x2="776" y2="20" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
            <line x1="24" y1="60" x2="776" y2="60" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
            <line x1="24" y1="100" x2="776" y2="100" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />

            {/* Area Fill */}
            {waveSvgData.areaD && (
              <path d={waveSvgData.areaD} fill="url(#waveGradient)" />
            )}

            {/* Smooth Bezier Stroke */}
            {waveSvgData.pathD && (
              <path
                d={waveSvgData.pathD}
                fill="none"
                stroke="url(#waveStroke)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Interactive Day Nodes on the curve */}
            {waveSvgData.points.map((p, idx) => {
              const isHovered = hoveredWaveIndex === idx;
              const isToday = p.stat.date === today;
              return (
                <g key={p.stat.date} className="cursor-pointer">
                  {/* Invisible hit target */}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="12"
                    fill="transparent"
                    onMouseEnter={() => setHoveredWaveIndex(idx)}
                    onMouseLeave={() => setHoveredWaveIndex(null)}
                  />
                  {/* Glowing node outer circle */}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isHovered ? 6 : isToday ? 4.5 : 3.5}
                    fill={isToday ? '#22D3EE' : isHovered ? '#FFFFFF' : '#818CF8'}
                    stroke="#1C1917"
                    strokeWidth="2"
                    className="transition-all duration-150 pointer-events-none"
                  />
                </g>
              );
            })}
          </svg>

          {/* Interactive Floating Tooltip */}
          {hoveredWaveIndex !== null && waveSvgData.points[hoveredWaveIndex] && (
            <div
              className="absolute z-20 pointer-events-none px-3 py-1.5 rounded-xl bg-stone-900/95 border border-cyan-400/40 text-white shadow-2xl backdrop-blur-md transform -translate-x-1/2 -translate-y-full"
              style={{
                left: `${(waveSvgData.points[hoveredWaveIndex].x / 800) * 100}%`,
                top: `${(waveSvgData.points[hoveredWaveIndex].y / 120) * 100}%`,
                marginTop: '-10px',
              }}
            >
              <div className="text-[10px] font-mono text-cyan-300 font-bold uppercase">
                {waveSvgData.points[hoveredWaveIndex].stat.date} ({waveSvgData.points[hoveredWaveIndex].stat.dayName})
              </div>
              <div className="text-xs font-extrabold flex items-center gap-1.5 mt-0.5">
                <span>{waveSvgData.points[hoveredWaveIndex].stat.rate}% Completed</span>
                <span className="text-[10px] text-stone-400 font-mono">
                  ({waveSvgData.points[hoveredWaveIndex].stat.completedCount}/{waveSvgData.points[hoveredWaveIndex].stat.totalScheduled} habits)
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* CREATE HABIT ACCORDION FORM */}
      {showAddForm && (
        <form
          onSubmit={handleCreateHabit}
          className="p-6 rounded-3xl border border-white/20 bg-gradient-to-br from-white/[0.08] via-white/[0.03] to-indigo-500/[0.06] shadow-xl space-y-5 backdrop-blur-md"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-300" />
              <h3 className="text-sm font-extrabold text-white">Create Recurring Habit</h3>
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs text-stone-400 hover:text-white"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
            <div className="md:col-span-2">
              <label className="block text-[11px] font-mono uppercase font-bold text-stone-300 mb-1">
                Habit Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Cardio / Running Session"
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-white/15 bg-stone-900/80 text-white focus:outline-none focus:border-cyan-400"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase font-bold text-stone-300 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-white/15 bg-stone-900/80 text-stone-200 focus:outline-none font-medium"
              >
                <option value="Health">Health</option>
                <option value="Faith">Faith</option>
                <option value="University">University</option>
                <option value="Business">Business</option>
                <option value="Personal">Personal</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase font-bold text-stone-300 mb-1">
                Frequency
              </label>
              <select
                value={frequency}
                onChange={e => setFrequency(e.target.value as Habit['frequency'])}
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-white/15 bg-stone-900/80 text-stone-200 focus:outline-none font-medium"
              >
                <option value="daily">Daily</option>
                <option value="weekdays">Weekdays</option>
                <option value="custom">Custom (e.g. 3x/week)</option>
              </select>
            </div>
          </div>

          {/* STICKER LOGO & CHECKMARK PALETTE PICKER */}
          <div className="p-4 rounded-2xl border border-white/10 bg-stone-900/70 space-y-4">
            {/* 1. Checkmark Theme Palette */}
            <div>
              <span className="text-[10px] font-mono uppercase text-stone-400 font-bold block mb-1.5">
                1. Checkmark Luminous Palette:
              </span>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(HABIT_THEMES) as HabitThemeColor[]).map(thKey => {
                  const th = HABIT_THEMES[thKey];
                  const isSelected = newThemeColor === thKey;
                  return (
                    <button
                      key={thKey}
                      type="button"
                      onClick={() => setNewThemeColor(thKey)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                        isSelected
                          ? `${th.gradientClass} ring-2 ring-white/50 scale-105`
                          : 'bg-stone-800/80 border-white/10 text-stone-300 hover:border-white/25'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/30"
                        style={{ backgroundColor: th.primaryHex }}
                      />
                      <span>{th.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Universal Sticker Customizer Panel */}
            <div className="pt-2 border-t border-white/10">
              <StickerCustomizerPanel
                shape={newStickerShape}
                colorId={newStickerColor}
                icon={newStickerIcon}
                onChange={(updates) => {
                  if (updates.shape) setNewStickerShape(updates.shape);
                  if (updates.colorId) setNewStickerColor(updates.colorId);
                  if (updates.icon) setNewStickerIcon(updates.icon);
                }}
                title="Habit Die-Cut Sticker Badge"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-xs text-stone-400 hover:text-white rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 hover:from-indigo-600 hover:to-cyan-500 rounded-xl shadow-md"
            >
              Save Habit
            </button>
          </div>
        </form>
      )}

      {/* HABIT CARDS WITH 14-DAY MATRIX & LIVE CUSTOMIZER POPOVER */}
      <div className="space-y-4">
        {habits.map(habit => {
          const completionsCount = pastDays.filter(d => {
            const log = habitLogs.find(l => l.habitId === habit.id && l.date === d);
            return log?.completed;
          }).length;

          const isDoneToday = !!habitLogs.find(l => l.habitId === habit.id && l.date === today && l.completed);

          // Resolve Sticker & Theme with intelligent defaults (Cardio defaults to dumbbell, etc.)
          const defaultRec = getRecommendedSticker(habit.category, false, true);
          const activeShape = habit.stickerShape || defaultRec.shape;
          const activeColor = habit.stickerColor || (habit.title.toLowerCase().includes('cardio') ? 'mint' : defaultRec.colorId);
          const activeIcon = habit.stickerIcon || (habit.title.toLowerCase().includes('cardio') ? 'dumbbell' : defaultRec.iconKey);
          const activeThemeKey: HabitThemeColor = habit.themeColor || (habit.category === 'Health' ? 'emerald' : habit.category === 'Faith' ? 'violet' : habit.category === 'University' ? 'cyan' : 'indigo');
          const activeTheme = HABIT_THEMES[activeThemeKey] || HABIT_THEMES.emerald;

          const isEditingThis = editingHabitId === habit.id;

          return (
            <div
              key={habit.id}
              className="p-5 rounded-3xl border border-[#C8B3A0] dark:border-white/12 bg-[#FAF6F2] dark:bg-[#1a1918]/90 shadow-xl space-y-4 transition-all duration-200"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  {/* Clickable Sticker to open Quick Customizer Popover */}
                  <div className="relative group">
                    <button
                      type="button"
                      onClick={() => setEditingHabitId(isEditingThis ? null : habit.id)}
                      className="focus:outline-none transition-transform hover:scale-105"
                      title="Click to customize sticker logo & checkmark color"
                    >
                      <ChunkySticker
                        shape={activeShape}
                        colorId={activeColor}
                        icon={activeIcon}
                        size="md"
                        tilt={-3}
                      />
                    </button>
                    <span className="absolute -bottom-1 -right-1 p-0.5 bg-stone-900 border border-white/30 rounded-full text-[9px] text-cyan-300 opacity-70 group-hover:opacity-100">
                      <Sliders className="w-2.5 h-2.5" />
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-base text-[#181310] dark:text-white">
                        {habit.title}
                      </h3>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${activeTheme.bgSubtleClass} ${activeTheme.textClass} ${activeTheme.borderClass}`}>
                        {habit.category}
                      </span>
                    </div>

                    <p className="text-xs text-[#524339] dark:text-stone-400 font-medium mt-1">
                      {habit.frequency === 'daily' ? 'Every day' : habit.frequency === 'weekdays' ? 'Weekdays only' : 'Custom'}
                      {habit.target ? ` · Target: ${habit.target}` : ''}
                      {' · '}
                      <span className="font-mono font-bold text-[#181310] dark:text-white">
                        {completionsCount} / 14 days logged
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  {/* Today Quick Check-In Button with 2-color Glowing Glass Theme */}
                  <button
                    onClick={() => toggleHabitLog(habit.id, today)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      isDoneToday
                        ? `${activeTheme.gradientClass} scale-105`
                        : 'border border-[#C8B3A0] dark:border-white/20 text-[#181310] dark:text-white hover:text-black dark:hover:text-white hover:border-[#1E1916] bg-[#EFE7DE] dark:bg-white/10 shadow-xs'
                    }`}
                  >
                    <Check className={`w-4 h-4 ${isDoneToday ? 'stroke-[3]' : 'opacity-40'}`} />
                    <span>{isDoneToday ? 'Done Today ✓' : 'Log Today'}</span>
                  </button>

                  <button
                    onClick={() => deleteHabit(habit.id)}
                    className="p-2 text-stone-500 hover:text-rose-500 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    title="Delete habit"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* LIVE CUSTOMIZER POPOVER FOR THIS HABIT */}
              {isEditingThis && (
                <div className="p-4 rounded-2xl bg-stone-900/95 border border-cyan-400/30 space-y-3.5 shadow-2xl animate-in fade-in duration-150">
                  <div className="flex items-center justify-between text-xs font-bold text-white">
                    <span>Customize Habit Logo & Theme Palette</span>
                    <button
                      type="button"
                      onClick={() => setEditingHabitId(null)}
                      className="text-stone-400 hover:text-white p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* 1. Checkmark Luminous Palette */}
                  <div>
                    <span className="text-[10px] font-mono uppercase text-stone-400 block mb-1.5 font-bold">
                      1. Checkmark Luminous Palette:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {(Object.keys(HABIT_THEMES) as HabitThemeColor[]).map(thKey => {
                        const th = HABIT_THEMES[thKey];
                        const isSelected = activeThemeKey === thKey;
                        return (
                          <button
                            key={thKey}
                            type="button"
                            onClick={() => handleUpdateHabitCustomization(habit, { themeColor: thKey })}
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-bold transition-all ${
                              isSelected
                                ? `${th.gradientClass} ring-2 ring-white/50 scale-105`
                                : 'bg-stone-800 border-white/10 text-stone-300'
                            }`}
                          >
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: th.primaryHex }} />
                            <span>{th.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Universal Sticker Customizer Panel */}
                  <div className="pt-2 border-t border-white/10">
                    <StickerCustomizerPanel
                      shape={activeShape}
                      colorId={activeColor}
                      icon={activeIcon}
                      onChange={(updates) => {
                        handleUpdateHabitCustomization(habit, {
                          stickerShape: updates.shape,
                          stickerColor: updates.colorId,
                          stickerIcon: updates.icon,
                        });
                      }}
                      title={`Badge: ${habit.title}`}
                    />
                  </div>
                </div>
              )}

              {/* 14-DAY CALENDAR MATRIX SQUARES */}
              <div className="pt-3 border-t border-[#C8B3A0]/60 dark:border-white/10">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#524339] dark:text-stone-400 font-mono">
                    14-Day Check-in History
                  </span>
                  <span className="text-[10px] text-[#524339] dark:text-stone-400">
                    Click any square to toggle completion
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1 sm:gap-2 overflow-x-auto pb-1">
                  {pastDays.map(d => {
                    const { dayName, dayNumber, isToday } = formatDayHeader(d);
                    const log = habitLogs.find(l => l.habitId === habit.id && l.date === d);
                    const isCompleted = !!log?.completed;

                    return (
                      <button
                        key={d}
                        onClick={() => toggleHabitLog(habit.id, d)}
                        className={`flex flex-col items-center gap-1.5 p-1.5 rounded-2xl transition-all ${
                          isToday
                            ? 'bg-gradient-to-b from-indigo-500/25 to-cyan-500/10 ring-1 ring-cyan-400/60 shadow-[0_0_12px_rgba(34,211,238,0.2)]'
                            : 'hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                        title={`${d} (${dayName}) - ${isCompleted ? 'Completed' : 'Not recorded'}`}
                      >
                        <span className="text-[10px] font-bold text-[#524339] dark:text-stone-400 font-mono">
                          {dayName.slice(0, 1)}
                        </span>

                        {/* 2-Color Glowing Glass Check-in Square */}
                        <div
                          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center transition-all ${
                            isCompleted
                              ? `${activeTheme.gradientClass} scale-105`
                              : 'bg-[#EFE7DE] dark:bg-stone-900/80 border border-[#C8B3A0] dark:border-white/10 text-transparent'
                          }`}
                        >
                          {isCompleted ? (
                            <Check className="w-4 h-4 stroke-[3]" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#8C705B] dark:bg-stone-700 block" />
                          )}
                        </div>

                        <span className={`text-[10px] font-mono font-bold ${isToday ? 'text-[#8C4B23] dark:text-cyan-300' : 'text-[#524339] dark:text-stone-400'}`}>
                          {dayNumber}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}

        {habits.length === 0 && (
          <div className="p-12 text-center rounded-3xl border border-dashed border-white/15 bg-stone-900/40 text-stone-400 space-y-3">
            <TrendingUp className="w-10 h-10 mx-auto text-cyan-400/50" />
            <p className="font-extrabold text-base text-white">No habits created yet</p>
            <p className="text-xs text-stone-400 max-w-sm mx-auto">
              Track study blocks, morning prayer, cardio sessions, or coding sprints with tactile checkmark stamps.
            </p>
            <button
              onClick={() => setShowAddForm(true)}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-xl shadow-md"
            >
              + Add your first habit
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
