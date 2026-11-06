import React, { useState } from 'react';
import { useDaymark } from '../context/DaymarkContext';
import {
  findActivityConflicts,
  formatDayHeader,
  formatDuration,
  shiftDate,
  timeToMinutes,
} from '../utils/dateUtils';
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
  Sparkles,
} from 'lucide-react';
import { Task } from '../types';

export const DayWorkspace: React.FC = () => {
  const {
    selectedDate,
    setSelectedDate,
    activities,
    tasks,
    dayNotes,
    saveDayNote,
    toggleActivityComplete,
    openActivityModal,
    openTaskModal,
    quickAddTask,
    toggleTaskStatus,
    deleteActivity,
    deleteTask,
  } = useDaymark();

  const [quickTaskTitle, setQuickTaskTitle] = useState('');
  const [dayNoteText, setDayNoteText] = useState('');
  const [dayHighlightText, setDayHighlightText] = useState('');
  const [isEditingNote, setIsEditingNote] = useState(false);

  const { dayName, dayNumber, monthName, isToday } = formatDayHeader(selectedDate);

  // Activities for this date
  const dayActivities = activities
    .filter(a => a.date === selectedDate && !a.cancelled)
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

  // Tasks for this date
  const scheduledTasks = tasks.filter(t => t.scheduledDate === selectedDate || t.dueDate === selectedDate);
  const unscheduledTasks = tasks.filter(t => !t.scheduledDate && t.status !== 'done');

  // Conflict & Buffer warnings
  const conflicts = findActivityConflicts(dayActivities);

  const bufferWarnings: { act1: string; act2: string; gap: number }[] = [];
  for (let i = 0; i < dayActivities.length - 1; i++) {
    const endM = timeToMinutes(dayActivities[i].endTime);
    const startNextM = timeToMinutes(dayActivities[i + 1].startTime);
    const gap = startNextM - endM;
    if (gap > 0 && gap < 15) {
      bufferWarnings.push({
        act1: dayActivities[i].title,
        act2: dayActivities[i + 1].title,
        gap,
      });
    }
  }

  // Day notes record
  const currentNoteRecord = dayNotes.find(n => n.date === selectedDate);

  // Time calculations
  const plannedMinutes = dayActivities.reduce((acc, a) => acc + (a.plannedDurationMinutes || 0), 0);
  const actualMinutes = dayActivities.reduce(
    (acc, a) => acc + (a.actualDurationMinutes || a.plannedDurationMinutes || 0),
    0
  );

  const handleQuickTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTaskTitle.trim()) return;
    await quickAddTask(quickTaskTitle, selectedDate);
    setQuickTaskTitle('');
  };

  const handleSaveNotes = async () => {
    await saveDayNote({
      date: selectedDate,
      dayType: currentNoteRecord?.dayType,
      notes: dayNoteText,
      highlight: dayHighlightText,
    });
    setIsEditingNote(false);
  };

  return (
    <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-5 md:p-6 shadow-xs space-y-6">
      {/* Workspace Header with Date Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[var(--border-subtle)] gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
            <button
              onClick={() => setSelectedDate(shiftDate(selectedDate, -1))}
              title="Previous Day"
              className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSelectedDate(shiftDate(selectedDate, 1))}
              title="Next Day"
              className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] tracking-tight">
                {dayName}, {monthName} {dayNumber}
              </h2>
              {isToday && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  Today
                </span>
              )}
            </div>
            <p className="text-xs font-medium text-[var(--text-secondary)] mt-0.5">
              {currentNoteRecord?.dayType || 'Daily focus & activity workspace'}
            </p>
          </div>
        </div>

        {/* Time summary & Add Activity Action */}
        <div className="flex items-center gap-4">
          <div className="text-right text-xs">
            <span className="font-mono font-bold text-[var(--text-primary)] block">
              {formatDuration(plannedMinutes)} planned
            </span>
            <span className="text-[var(--text-muted)] font-mono text-[11px]">
              {formatDuration(actualMinutes)} logged
            </span>
          </div>

          <button
            onClick={() => openActivityModal({ date: selectedDate })}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white btn-glow-primary rounded-xl shadow-xs transition-all whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Add Event</span>
          </button>
        </div>
      </div>

      {/* Warnings & Buffer Notices */}
      {conflicts.length > 0 && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-900 dark:text-rose-200 text-xs flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block">Scheduling Conflict Detected</span>
            {conflicts.map((c, idx) => (
              <span key={idx} className="block mt-0.5 text-rose-800 dark:text-rose-300">
                "{c.title1}" overlaps with "{c.title2}" ({c.time})
              </span>
            ))}
          </div>
        </div>
      )}

      {bufferWarnings.length > 0 && (
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2.5">
          <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block">Tight Transition Buffer</span>
            {bufferWarnings.map((bw, idx) => (
              <span key={idx} className="block mt-0.5">
                Only {bw.gap} minutes between "{bw.act1}" and "{bw.act2}". Consider adding travel time.
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 2-Column Responsive Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Scheduled Day Timeline Breakdown (7 Cols) */}
        <div className="lg:col-span-7 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#615CFA]" />
              <span>Day Schedule</span>
            </h3>
            <span className="text-xs font-mono font-semibold text-[var(--text-muted)]">
              {dayActivities.length} items
            </span>
          </div>

          {dayActivities.length === 0 ? (
            <div className="p-8 text-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40 text-xs text-[var(--text-muted)] space-y-2">
              <Calendar className="w-6 h-6 mx-auto text-[#615CFA] opacity-60" />
              <p className="font-medium text-[var(--text-primary)]">No activities scheduled for this date</p>
              <button
                onClick={() => openActivityModal({ date: selectedDate })}
                className="text-xs font-semibold text-[#615CFA] hover:underline"
              >
                + Schedule an activity now
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {dayActivities.map((act) => (
                <div
                  key={act.id}
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                    act.completed
                      ? 'bg-[var(--bg-surface-subtle)]/80 border-[var(--border-subtle)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[#615CFA]/50 shadow-2xs'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      onClick={() => toggleActivityComplete(act.id)}
                      className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors shrink-0 ${
                        act.completed
                          ? 'bg-[#20AF9B] border-[#20AF9B] text-white shadow-2xs'
                          : 'border-[var(--border-strong)] hover:border-[#615CFA] text-transparent'
                      }`}
                      title={act.completed ? 'Mark incomplete' : 'Mark completed'}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-sm font-bold truncate ${
                            act.completed ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {act.title}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-indigo-50 text-[#615CFA] dark:bg-indigo-950/50 dark:text-indigo-300">
                          {act.category}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 mt-0.5 text-xs text-[var(--text-secondary)] font-mono">
                        <span className="font-medium">{act.startTime}–{act.endTime}</span>
                        <span>·</span>
                        <span>{formatDuration(act.plannedDurationMinutes)}</span>
                        {act.actualDurationMinutes && act.actualDurationMinutes !== act.plannedDurationMinutes && (
                          <span className="text-[#F1A43B] font-semibold">
                            (Logged: {formatDuration(act.actualDurationMinutes)})
                          </span>
                        )}
                      </div>

                      {act.description && (
                        <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-1">
                          {act.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => openActivityModal(act)}
                      className="p-1.5 text-[var(--text-muted)] hover:text-[#615CFA] rounded-lg hover:bg-[var(--bg-surface-subtle)] transition-colors"
                      title="Edit activity"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteActivity(act.id)}
                      className="p-1.5 text-[var(--text-muted)] hover:text-rose-600 rounded-lg hover:bg-[var(--bg-surface-subtle)] transition-colors"
                      title="Delete activity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Tasks for Today + Day Notes (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Day Tasks Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#20AF9B]" />
                <span>Today's Tasks</span>
              </h3>
              <span className="text-xs font-mono font-semibold text-[var(--text-muted)]">
                {scheduledTasks.filter(t => t.status === 'done').length}/{scheduledTasks.length}
              </span>
            </div>

            {/* Quick Add Task Input */}
            <form onSubmit={handleQuickTaskSubmit} className="flex gap-2">
              <input
                type="text"
                value={quickTaskTitle}
                onChange={e => setQuickTaskTitle(e.target.value)}
                placeholder="Capture task for today... (Enter)"
                className="flex-1 px-3 py-2 text-xs rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[#615CFA]"
              />
              <button
                type="submit"
                disabled={!quickTaskTitle.trim()}
                className="px-3.5 py-2 text-xs font-semibold text-white btn-glow-primary disabled:opacity-50 rounded-xl transition-all"
              >
                Add
              </button>
            </form>

            {/* Scheduled Tasks List */}
            <div className="space-y-2">
              {scheduledTasks.map((t) => (
                <div
                  key={t.id}
                  className="p-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between gap-2 hover:border-[#615CFA]/40 transition-colors text-xs shadow-2xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      onClick={() => toggleTaskStatus(t.id)}
                      className={`text-[#20AF9B] hover:opacity-80 transition-opacity`}
                    >
                      {t.status === 'done' ? (
                        <CheckCircle2 className="w-4 h-4 text-[#20AF9B]" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                    <span
                      onClick={() => openTaskModal(t)}
                      className={`truncate font-medium cursor-pointer ${
                        t.status === 'done' ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {t.title}
                    </span>
                  </div>

                  {t.priority !== 'none' && (
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                        t.priority === 'high'
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                          : t.priority === 'medium'
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {t.priority.toUpperCase()}
                    </span>
                  )}
                </div>
              ))}

              {scheduledTasks.length === 0 && (
                <p className="text-xs text-[var(--text-muted)] italic py-1">
                  No tasks assigned to today yet.
                </p>
              )}
            </div>
          </div>

          {/* Day Notes & Reflection Card */}
          <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/70 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#615CFA]" />
                <span>Day Notes & Focus</span>
              </span>

              {!isEditingNote ? (
                <button
                  onClick={() => {
                    setDayNoteText(currentNoteRecord?.notes || '');
                    setDayHighlightText(currentNoteRecord?.highlight || '');
                    setIsEditingNote(true);
                  }}
                  className="text-[11px] font-semibold text-[#615CFA] hover:underline"
                >
                  Edit Note
                </button>
              ) : (
                <button
                  onClick={handleSaveNotes}
                  className="text-[11px] font-bold text-[#615CFA] hover:underline"
                >
                  Save
                </button>
              )}
            </div>

            {isEditingNote ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={dayHighlightText}
                  onChange={e => setDayHighlightText(e.target.value)}
                  placeholder="Key highlight of the day..."
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] focus:outline-none"
                />
                <textarea
                  value={dayNoteText}
                  onChange={e => setDayNoteText(e.target.value)}
                  placeholder="Observations, lessons, and thoughts..."
                  rows={3}
                  className="w-full text-xs p-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] focus:outline-none resize-none"
                />
              </div>
            ) : (
              <div className="text-xs space-y-1.5">
                {currentNoteRecord?.highlight && (
                  <p className="font-bold text-[#615CFA]">
                    ★ {currentNoteRecord.highlight}
                  </p>
                )}
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  {currentNoteRecord?.notes || 'No reflections recorded for this day yet.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
