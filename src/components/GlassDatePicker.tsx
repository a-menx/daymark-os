import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  formatLocalDate,
  getTodayDateString,
  parseLocalDate,
  shiftDate,
} from '../utils/dateUtils';
import { Calendar, ChevronLeft, ChevronRight, X, Sparkles } from 'lucide-react';

export interface GlassDatePickerProps {
  value?: string; // YYYY-MM-DD
  onChange: (dateStr: string) => void;
  placeholder?: string;
  className?: string;
  align?: 'left' | 'right';
  disabled?: boolean;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export const GlassDatePicker: React.FC<GlassDatePickerProps> = ({
  value,
  onChange,
  placeholder = 'Select date...',
  className = '',
  align = 'left',
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const todayStr = useMemo(() => getTodayDateString(), []);

  // Initialize view month/year based on value or today
  const [viewDate, setViewDate] = useState<Date>(() => {
    if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return parseLocalDate(value);
    }
    return new Date();
  });

  // Keep viewDate in sync when value changes from outside
  useEffect(() => {
    if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      setViewDate(parseLocalDate(value));
    }
  }, [value]);

  // Click outside to close popover
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Quick preset calculations
  const presets = useMemo(() => {
    const today = parseLocalDate(todayStr);

    // Tomorrow
    const tomorrowStr = shiftDate(todayStr, 1);

    // Next Monday
    const dayOfWeek = today.getDay(); // 0 is Sun, 1 is Mon...
    const daysUntilNextMon = dayOfWeek === 0 ? 1 : 8 - dayOfWeek;
    const nextMonStr = shiftDate(todayStr, daysUntilNextMon);

    // +7 Days
    const plus7Str = shiftDate(todayStr, 7);

    return [
      { label: 'Today', date: todayStr },
      { label: 'Tomorrow', date: tomorrowStr },
      { label: 'Next Mon', date: nextMonStr },
      { label: '+7 Days', date: plus7Str },
    ];
  }, [todayStr]);

  // Calendar matrix calculation for viewDate month (Monday-first)
  const calendarDays = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    const totalDays = lastDayOfMonth.getDate();

    // Monday-first index: JS 0 is Sunday, so (day + 6) % 7 gives 0 for Monday, 6 for Sunday
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;

    const days: { dateStr: string; dayNum: number; isCurrentMonth: boolean }[] = [];

    // Preceding month trailing days
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startOffset - 1; i >= 0; i--) {
      const prevDate = new Date(year, month - 1, prevMonthLastDay - i);
      days.push({
        dateStr: formatLocalDate(prevDate),
        dayNum: prevMonthLastDay - i,
        isCurrentMonth: false,
      });
    }

    // Current month days
    for (let d = 1; d <= totalDays; d++) {
      const curDate = new Date(year, month, d);
      days.push({
        dateStr: formatLocalDate(curDate),
        dayNum: d,
        isCurrentMonth: true,
      });
    }

    // Trailing next month days to complete 7-day row
    const remainder = (7 - (days.length % 7)) % 7;
    for (let d = 1; d <= remainder; d++) {
      const nextDate = new Date(year, month + 1, d);
      days.push({
        dateStr: formatLocalDate(nextDate),
        dayNum: d,
        isCurrentMonth: false,
      });
    }

    return days;
  }, [viewDate]);

  const handlePrevMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const handleNextMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  const handleSelectDate = (dateStr: string) => {
    onChange(dateStr);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    setIsOpen(false);
  };

  // Formatted display label
  const displayLabel = useMemo(() => {
    if (!value) return placeholder;
    try {
      const d = parseLocalDate(value);
      if (isNaN(d.getTime())) return value;
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return value;
    }
  }, [value, placeholder]);

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      {/* Click-Anywhere Smoked-Glass Trigger Pill */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs font-mono transition-all cursor-pointer ${
          value
            ? 'border-cyan-400/50 bg-stone-900/90 text-cyan-200 font-bold shadow-xs'
            : 'border-stone-300 dark:border-white/15 bg-white dark:bg-stone-900/80 text-stone-700 dark:text-stone-300 hover:border-cyan-400'
        }`}
      >
        <div className="flex items-center gap-2 truncate">
          <Calendar className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span className="truncate">{displayLabel}</span>
        </div>

        {value ? (
          <span
            onClick={handleClear}
            className="p-0.5 rounded hover:bg-white/20 text-stone-400 hover:text-white transition-colors"
            title="Clear date"
          >
            <X className="w-3 h-3" />
          </span>
        ) : null}
      </button>

      {/* Floating Smoked-Glass Calendar Popover */}
      {isOpen && (
        <div
          className={`absolute top-full mt-2 z-50 w-72 p-3.5 rounded-2xl border border-white/20 bg-stone-950/95 shadow-2xl backdrop-blur-2xl text-white select-none animate-in fade-in zoom-in-95 duration-100 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {/* Quick Date Presets Row */}
          <div className="flex items-center gap-1 overflow-x-auto pb-2.5 mb-2.5 border-b border-white/10">
            {presets.map(p => (
              <button
                key={p.label}
                type="button"
                onClick={() => handleSelectDate(p.date)}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold whitespace-nowrap transition-colors ${
                  value === p.date
                    ? 'bg-cyan-400 text-stone-950 shadow-xs'
                    : 'bg-white/10 text-stone-300 hover:bg-white/20 hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
            {value && (
              <button
                type="button"
                onClick={handleClear}
                className="px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold whitespace-nowrap bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 transition-colors ml-auto"
              >
                Clear
              </button>
            )}
          </div>

          {/* Month & Year Navigation Header */}
          <div className="flex items-center justify-between mb-3 px-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1 rounded-lg text-stone-400 hover:text-white hover:bg-white/10 transition-colors"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="text-xs font-mono font-bold tracking-wider text-cyan-300">
              {MONTH_NAMES[viewDate.getMonth()]} {viewDate.getFullYear()}
            </span>

            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1 rounded-lg text-stone-400 hover:text-white hover:bg-white/10 transition-colors"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* 7-Column Weekday Headers (M T W T F S S) */}
          <div className="grid grid-cols-7 gap-1 mb-1 text-center">
            {WEEKDAY_LABELS.map((w, idx) => (
              <span
                key={idx}
                className="text-[10px] font-mono font-bold text-stone-500"
              >
                {w}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map(({ dateStr, dayNum, isCurrentMonth }) => {
              const isSelected = value === dateStr;
              const isToday = dateStr === todayStr;

              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => handleSelectDate(dateStr)}
                  className={`h-7 rounded-lg text-xs font-mono transition-all flex items-center justify-center cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-r from-cyan-400 to-indigo-500 text-stone-950 font-black shadow-md scale-105 ring-1 ring-cyan-300'
                      : isToday
                      ? 'bg-amber-400/25 text-amber-300 font-bold border border-amber-400/40'
                      : isCurrentMonth
                      ? 'text-stone-200 hover:bg-white/15'
                      : 'text-stone-600 hover:text-stone-400 hover:bg-white/5'
                  }`}
                >
                  {dayNum}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default GlassDatePicker;
