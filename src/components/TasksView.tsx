import React, { useState } from 'react';
import { useDaymark } from '../context/DaymarkContext';
import { Priority, Task } from '../types';
import { getTodayDateString, shiftDate } from '../utils/dateUtils';
import { ChunkySticker } from './ChunkySticker';
import { StickerCustomizerPanel } from './StickerCustomizerPanel';
import { getRecommendedSticker } from '../utils/stickerEngine';
import {
  CheckCircle2,
  Circle,
  Plus,
  Calendar,
  Clock,
  Trash2,
  Edit2,
  ArrowRight,
  CheckSquare,
  Sparkles,
  Flame,
  Repeat,
  Sliders,
} from 'lucide-react';

export const TasksView: React.FC = () => {
  const {
    tasks,
    saveTask,
    deleteTask,
    toggleTaskStatus,
    openTaskModal,
    openActivityModal,
  } = useDaymark();

  const [filter, setFilter] = useState<'all' | 'unscheduled' | 'today' | 'high' | 'done'>('all');
  const [quickTitle, setQuickTitle] = useState('');
  const [quickPriority, setQuickPriority] = useState<Priority>('none');
  const [quickDate, setQuickDate] = useState<string>('');
  const [editingTaskStickerId, setEditingTaskStickerId] = useState<string | null>(null);

  const today = getTodayDateString();

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    const newTask: Task = {
      id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      title: quickTitle.trim(),
      priority: quickPriority,
      category: 'Personal',
      status: 'todo',
      dueDate: quickDate || undefined,
      scheduledDate: quickDate || undefined,
      subtasks: [],
      createdAt: new Date().toISOString(),
    };
    await saveTask(newTask);
    setQuickTitle('');
    setQuickDate('');
    setQuickPriority('none');
  };

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'done') return t.status === 'done';
    if (t.status === 'done' && filter !== 'all') return false;

    if (filter === 'unscheduled') return !t.scheduledDate && !t.dueDate;
    if (filter === 'today') return t.scheduledDate === today || t.dueDate === today;
    if (filter === 'high') return t.priority === 'high';
    return true;
  });

  const activeTasks = filteredTasks.filter(t => t.status !== 'done');
  const completedTasks = filteredTasks.filter(t => t.status === 'done');

  const carryForwardToTomorrow = async (task: Task) => {
    await saveTask({
      ...task,
      scheduledDate: shiftDate(today, 1),
      dueDate: shiftDate(today, 1),
    });
  };

  const scheduleToCalendar = (task: Task) => {
    openActivityModal({
      title: task.title,
      description: task.details,
      date: task.scheduledDate || today,
      startTime: '10:00',
      endTime: '11:00',
      category: 'Personal',
      taskId: task.id,
      goalId: task.goalId,
      projectId: task.projectId,
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[var(--border-subtle)] gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Tasks & Priorities
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Capture quickly, prioritize clearly, and schedule into the weekly calendar when ready.
          </p>
        </div>

        <button
          onClick={() => openTaskModal()}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#FAF6F2] bg-[#1E1916] hover:bg-[#332B26] border border-[#3A302A] dark:bg-white dark:text-stone-950 dark:hover:bg-stone-100 rounded-xl shadow-md transition-all whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>New Task</span>
        </button>
      </div>

      {/* Quick Capture Input Bar */}
      <div className="p-4 rounded-2xl border border-[#C8B3A0] dark:border-[var(--border-subtle)] bg-[#FAF6F2] dark:bg-[var(--bg-surface)] shadow-sm">
        <form onSubmit={handleQuickAdd} className="flex flex-col md:flex-row gap-3">
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="Quick capture a task... (e.g. 'Read Raft consensus sections 5-6')"
            className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-[#C8B3A0] dark:border-[var(--border-subtle)] bg-[#EFE7DE] dark:bg-[var(--bg-surface-subtle)] text-[#181310] dark:text-[var(--text-primary)] placeholder:text-stone-400 focus:outline-none focus:border-[#1E1916]"
          />

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={quickDate}
              onChange={(e) => setQuickDate(e.target.value)}
              className="px-2.5 py-2 text-xs rounded-xl border border-[#C8B3A0] dark:border-[var(--border-subtle)] bg-[#EFE7DE] dark:bg-[var(--bg-surface-subtle)] text-[#181310] dark:text-[var(--text-secondary)] focus:outline-none"
            />

            <select
              value={quickPriority}
              onChange={(e) => setQuickPriority(e.target.value as Priority)}
              className="px-2.5 py-2 text-xs rounded-xl border border-[#C8B3A0] dark:border-[var(--border-subtle)] bg-[#EFE7DE] dark:bg-[var(--bg-surface-subtle)] text-[#181310] dark:text-[var(--text-secondary)] font-medium focus:outline-none"
            >
              <option value="none">Priority: None</option>
              <option value="low">Priority: Low</option>
              <option value="medium">Priority: Medium</option>
              <option value="high">Priority: High</option>
            </select>

            <button
              type="submit"
              disabled={!quickTitle.trim()}
              className="px-4 py-2 text-xs font-bold text-[#FAF6F2] bg-[#1E1916] hover:bg-[#332B26] border border-[#3A302A] dark:bg-white dark:text-stone-950 dark:hover:bg-stone-100 disabled:opacity-50 rounded-xl transition-all whitespace-nowrap shadow-sm"
            >
              Capture
            </button>
          </div>
        </form>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#EFE7DE] dark:bg-[var(--bg-surface-subtle)] border border-[#C8B3A0] dark:border-[var(--border-subtle)] w-fit overflow-x-auto">
        <button
          onClick={() => setFilter('all')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
            filter === 'all'
              ? 'bg-[#1E1916] text-[#FAF6F2] dark:bg-white dark:text-stone-950 shadow-xs'
              : 'text-[#524339] dark:text-stone-400 hover:text-[#181310] dark:hover:text-stone-200'
          }`}
        >
          All Active ({tasks.filter(t => t.status !== 'done').length})
        </button>
        <button
          onClick={() => setFilter('unscheduled')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
            filter === 'unscheduled'
              ? 'bg-[#1E1916] text-[#FAF6F2] dark:bg-white dark:text-stone-950 shadow-xs'
              : 'text-[#524339] dark:text-stone-400 hover:text-[#181310] dark:hover:text-stone-200'
          }`}
        >
          Unscheduled ({tasks.filter(t => !t.scheduledDate && t.status !== 'done').length})
        </button>
        <button
          onClick={() => setFilter('today')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
            filter === 'today'
              ? 'bg-[#1E1916] text-[#FAF6F2] dark:bg-[#615CFA] dark:text-white shadow-xs'
              : 'text-[#524339] dark:text-[var(--text-secondary)] hover:text-[#181310]'
          }`}
        >
          Due Today ({tasks.filter(t => (t.dueDate === today || t.scheduledDate === today) && t.status !== 'done').length})
        </button>
        <button
          onClick={() => setFilter('high')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
            filter === 'high'
              ? 'bg-[#991B1B] text-white dark:bg-rose-600 dark:text-white shadow-xs'
              : 'text-[#524339] dark:text-[var(--text-secondary)] hover:text-[#181310]'
          }`}
        >
          High Priority ({tasks.filter(t => t.priority === 'high' && t.status !== 'done').length})
        </button>
        <button
          onClick={() => setFilter('done')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
            filter === 'done'
              ? 'bg-[#166534] text-white dark:bg-emerald-600 dark:text-white shadow-xs'
              : 'text-[#524339] dark:text-[var(--text-secondary)] hover:text-[#181310]'
          }`}
        >
          Completed ({tasks.filter(t => t.status === 'done').length})
        </button>
      </div>

      {/* Task List */}
      <div className="space-y-2.5">
        {activeTasks.map((task) => {
          const completedSubtasks = task.subtasks.filter(st => st.completed).length;
          const rec = getRecommendedSticker(task.category, task.isUrgent, task.isStandingRoutine);
          const shape = task.stickerShape || rec.shape;
          const color = task.stickerColor || rec.colorId;
          const icon = task.stickerIcon || (task.isUrgent ? 'flame' : 'check');

          return (
            <div
              key={task.id}
              className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm ${
                task.isUrgent
                  ? 'bg-rose-950/20 border-rose-500/70 shadow-[0_0_15px_rgba(244,63,94,0.2)]'
                  : task.isStandingRoutine
                  ? 'bg-[#FAF6F2] dark:bg-[var(--bg-surface)] border-dashed border-2 border-amber-400/40'
                  : 'border-[#C8B3A0] dark:border-[var(--border-subtle)] bg-[#FAF6F2] dark:bg-[var(--bg-surface)] hover:border-[#8C705B]'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <button
                  onClick={() => toggleTaskStatus(task.id)}
                  className="mt-0.5 text-stone-400 hover:text-teal-600 dark:hover:text-teal-500 transition-colors shrink-0"
                  title="Mark done"
                >
                  <Circle className="w-5 h-5 stroke-[2]" />
                </button>

                <div className="relative group shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingTaskStickerId(editingTaskStickerId === task.id ? null : task.id)}
                    className="focus:outline-none transition-transform hover:scale-105"
                    title="Click to customize sticker badge"
                  >
                    <ChunkySticker
                      shape={shape}
                      colorId={color}
                      icon={icon}
                      size="sm"
                      tilt={-2}
                      glow={task.isUrgent}
                    />
                  </button>
                  <span className="absolute -bottom-1 -right-1 p-0.5 bg-stone-900 border border-white/30 rounded-full text-[8px] text-cyan-300 opacity-0 group-hover/sticker:opacity-100 transition-opacity">
                    <Sliders className="w-2 h-2" />
                  </span>
                </div>

                {editingTaskStickerId === task.id && (
                  <StickerCustomizerPanel
                    shape={shape}
                    colorId={color}
                    icon={icon}
                    mode="popover"
                    onClose={() => setEditingTaskStickerId(null)}
                    onChange={(updates) => {
                      saveTask({
                        ...task,
                        stickerShape: updates.shape ?? task.stickerShape,
                        stickerColor: updates.colorId ?? task.stickerColor,
                        stickerIcon: updates.icon ?? task.stickerIcon,
                      });
                    }}
                    title={`Customize Badge: ${task.title}`}
                  />
                )}

                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      onClick={() => openTaskModal(task)}
                      className="text-sm font-bold text-[#181310] dark:text-[var(--text-primary)] hover:text-indigo-600 cursor-pointer truncate"
                    >
                      {task.title}
                    </span>

                    {task.isUrgent && (
                      <span className="inline-flex items-center gap-1 text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded-full bg-rose-600 text-white animate-pulse">
                        <Flame className="w-2.5 h-2.5" /> URGENT
                      </span>
                    )}

                    {task.isStandingRoutine && (
                      <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-200 border border-cyan-400/30">
                        <Repeat className="w-2.5 h-2.5" /> ROUTINE
                      </span>
                    )}

                    {task.priority !== 'none' && (
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-md border ${
                          task.priority === 'high'
                            ? 'bg-[#FEE2E2] text-[#991B1B] border-[#F87171] font-black dark:bg-rose-500/20 dark:text-rose-200 dark:border-rose-500/40'
                            : task.priority === 'medium'
                            ? 'bg-indigo-500/15 text-indigo-800 dark:text-indigo-200 border-indigo-400/30 font-bold dark:bg-indigo-500/15'
                            : 'bg-[#DCFCE7] text-[#166534] border-[#86EFAC] font-black dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-500/40'
                        }`}
                      >
                        {task.priority.toUpperCase()}
                      </span>
                    )}

                    <span className="text-[11px] font-bold text-[#524339] dark:text-[var(--text-secondary)]">
                      {task.category}
                    </span>
                  </div>

                  {task.details && (
                    <p className="text-xs text-[#524339] dark:text-[var(--text-secondary)] line-clamp-1">
                      {task.details}
                    </p>
                  )}

                  {/* Subtasks snippet */}
                  {task.subtasks.length > 0 && (
                    <div className="flex items-center gap-2 text-[11px] text-[#524339] dark:text-[var(--text-muted)] font-mono">
                      <CheckSquare className="w-3.5 h-3.5 text-[#C25E2E] dark:text-[#615CFA]" />
                      <span>{completedSubtasks}/{task.subtasks.length} subtasks</span>
                    </div>
                  )}

                  {/* Date badge */}
                  <div className="flex items-center gap-3 text-[11px] text-[#524339] dark:text-[var(--text-secondary)] font-mono font-medium">
                    {task.dueDate && (
                      <span className="flex items-center gap-1 font-bold text-[#8C4B23] dark:text-[#38BDF8]">
                        <Calendar className="w-3 h-3 text-[#C25E2E] dark:text-[#38BDF8]" />
                        Due {task.dueDate}
                      </span>
                    )}
                    {task.scheduledDate && (
                      <span className="flex items-center gap-1 text-[#0D7A68] dark:text-[#20AF9B] font-bold">
                        <Clock className="w-3 h-3" />
                        Scheduled {task.scheduledDate}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                {!task.scheduledDate && (
                  <button
                    onClick={() => scheduleToCalendar(task)}
                    className="px-3 py-1.5 text-xs font-bold text-white bg-[#312E81] hover:bg-[#1E1B4B] dark:text-[#615CFA] dark:bg-indigo-950/40 dark:hover:bg-indigo-900/50 border border-[#4338CA] dark:border-indigo-400/30 rounded-lg transition-colors flex items-center gap-1 shadow-sm"
                    title="Put onto weekly calendar"
                  >
                    <span>Schedule</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}

                {task.dueDate && task.dueDate < today && (
                  <button
                    onClick={() => carryForwardToTomorrow(task)}
                    className="px-2.5 py-1.5 text-xs font-bold text-cyan-800 dark:text-cyan-200 bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 rounded-lg transition-all shadow-sm"
                    title="Move overdue task to tomorrow"
                  >
                    Carry Forward
                  </button>
                )}

                <button
                  onClick={() => openTaskModal(task)}
                  className="p-1.5 text-[var(--text-muted)] hover:text-[#615CFA] rounded-lg hover:bg-[var(--bg-surface-subtle)] transition-colors"
                  title="Edit task"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="p-1.5 text-[var(--text-muted)] hover:text-rose-600 rounded-lg hover:bg-[var(--bg-surface-subtle)] transition-colors"
                  title="Delete task"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}

        {/* Completed tasks list */}
        {filter === 'done' || (filter === 'all' && completedTasks.length > 0) ? (
          <div className="pt-4 space-y-2">
            <h4 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
              Completed Tasks ({completedTasks.length})
            </h4>
            {completedTasks.map((task) => (
              <div
                key={task.id}
                className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/70 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    onClick={() => toggleTaskStatus(task.id)}
                    className="text-[#20AF9B] hover:opacity-80 transition-opacity"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#20AF9B]" />
                  </button>
                  <span className="line-through text-[var(--text-muted)] font-medium truncate">
                    {task.title}
                  </span>
                </div>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="p-1 text-[var(--text-muted)] hover:text-rose-600 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        ) : null}

        {activeTasks.length === 0 && completedTasks.length === 0 && (
          <div className="p-12 text-center rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-muted)] space-y-2">
            <CheckSquare className="w-8 h-8 mx-auto text-[#615CFA] opacity-50" />
            <p className="font-bold text-sm text-[var(--text-primary)]">All clear</p>
            <p>No tasks match the active filter. Capture a new task above.</p>
          </div>
        )}
      </div>
    </div>
  );
};
