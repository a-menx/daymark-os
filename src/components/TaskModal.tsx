import React, { useState, useEffect } from 'react';
import { useDaymark } from '../context/DaymarkContext';
import { BackingShape, Priority, Subtask, Task, TaskStatus } from '../types';
import { getRecommendedSticker } from '../utils/stickerEngine';
import { StickerCustomizerPanel } from './StickerCustomizerPanel';
import { GlassDatePicker } from './GlassDatePicker';
import { ChunkySticker } from './ChunkySticker';
import { X, Trash2, Plus, CheckSquare, Square, Flame, Repeat, ChevronDown, ChevronUp } from 'lucide-react';

export const TaskModal: React.FC = () => {
  const {
    taskModalState,
    closeTaskModal,
    saveTask,
    deleteTask,
    goals,
    projects,
    selectedDate,
  } = useDaymark();

  const { isOpen, initialData } = taskModalState;

  const [id, setId] = useState('');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [priority, setPriority] = useState<Priority>('none');
  const [category, setCategory] = useState('Personal');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [dueDate, setDueDate] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [estimatedDurationMinutes, setEstimatedDurationMinutes] = useState<number | undefined>(undefined);
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [goalId, setGoalId] = useState('');
  const [projectId, setProjectId] = useState('');

  // Mechanics & Stickers
  const [isUrgent, setIsUrgent] = useState(false);
  const [isStandingRoutine, setIsStandingRoutine] = useState(false);
  const [stickerShape, setStickerShape] = useState<BackingShape>('blob-round');
  const [stickerColor, setStickerColor] = useState<string>('mint');
  const [stickerIcon, setStickerIcon] = useState<string>('check');
  const [showStickerPicker, setShowStickerPicker] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialData?.id) {
        setId(initialData.id);
        setTitle(initialData.title || '');
        setDetails(initialData.details || '');
        setPriority(initialData.priority || 'none');
        setCategory(initialData.category || 'Personal');
        setStatus(initialData.status || 'todo');
        setDueDate(initialData.dueDate || '');
        setScheduledDate(initialData.scheduledDate || '');
        setEstimatedDurationMinutes(initialData.estimatedDurationMinutes);
        setSubtasks(initialData.subtasks || []);
        setGoalId(initialData.goalId || '');
        setProjectId(initialData.projectId || '');
        setIsUrgent(!!initialData.isUrgent);
        setIsStandingRoutine(!!initialData.isStandingRoutine);

        const rec = getRecommendedSticker(
          initialData.category || 'Personal',
          initialData.isUrgent,
          initialData.isStandingRoutine
        );
        setStickerShape(initialData.stickerShape || rec.shape);
        setStickerColor(initialData.stickerColor || rec.colorId);
        setStickerIcon(initialData.stickerIcon || (initialData.isUrgent ? 'flame' : 'check'));
      } else {
        setId(`task_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`);
        setTitle(initialData?.title || '');
        setDetails(initialData?.details || '');
        setPriority(initialData?.priority || 'none');
        setCategory(initialData?.category || 'Personal');
        setStatus('todo');
        setDueDate(initialData?.dueDate || '');
        setScheduledDate(initialData?.scheduledDate || '');
        setEstimatedDurationMinutes(initialData?.estimatedDurationMinutes);
        setSubtasks(initialData?.subtasks || []);
        setGoalId(initialData?.goalId || '');
        setProjectId(initialData?.projectId || '');
        setIsUrgent(false);
        setIsStandingRoutine(false);

        const rec = getRecommendedSticker('Personal', false, false);
        setStickerShape(rec.shape);
        setStickerColor(rec.colorId);
        setStickerIcon('check');
      }
    }
  }, [isOpen, initialData, selectedDate]);

  if (!isOpen) return null;

  const handleAddSubtask = () => {
    if (!newSubtaskTitle.trim()) return;
    const newSt: Subtask = {
      id: `st_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      title: newSubtaskTitle.trim(),
      completed: false,
    };
    setSubtasks([...subtasks, newSt]);
    setNewSubtaskTitle('');
  };

  const toggleSubtask = (stId: string) => {
    setSubtasks(subtasks.map(st => st.id === stId ? { ...st, completed: !st.completed } : st));
  };

  const removeSubtask = (stId: string) => {
    setSubtasks(subtasks.filter(st => st.id !== stId));
  };

  const handleUrgentToggle = (checked: boolean) => {
    setIsUrgent(checked);
    if (checked) {
      setIsStandingRoutine(false);
      setStickerShape('starburst');
      setStickerColor('coral');
      setStickerIcon('flame');
      setPriority('high');
    }
  };

  const handleRoutineToggle = (checked: boolean) => {
    setIsStandingRoutine(checked);
    if (checked) {
      setIsUrgent(false);
      setStickerShape('blob-wave');
      setStickerColor('butter');
      setStickerIcon('coffee');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const taskPayload: Task = {
      id,
      title: title.trim(),
      details: details.trim() || undefined,
      priority,
      category,
      status,
      dueDate: dueDate || undefined,
      scheduledDate: scheduledDate || undefined,
      estimatedDurationMinutes,
      subtasks,
      goalId: goalId || undefined,
      projectId: projectId || undefined,
      createdAt: initialData?.createdAt || new Date().toISOString(),
      completedAt: status === 'done' ? (initialData?.completedAt || new Date().toISOString()) : undefined,
      isUrgent,
      isStandingRoutine,
      stickerShape,
      stickerColor,
      stickerIcon,
    };

    await saveTask(taskPayload);
    closeTaskModal();
  };

  const handleDelete = async () => {
    if (id) {
      await deleteTask(id);
      closeTaskModal();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-md">
      <div className="w-full max-w-lg max-h-[88vh] flex flex-col bg-stone-900/95 border border-white/20 text-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 backdrop-blur-2xl">
        <form onSubmit={handleSubmit} className="flex flex-col max-h-[88vh] overflow-hidden">
          {/* Header */}
          <div className="px-5 sm:px-6 py-4 border-b border-white/10 flex items-center justify-between bg-white/5 shrink-0">
            <div className="flex items-center gap-3">
              <ChunkySticker shape={stickerShape} colorId={stickerColor} icon={stickerIcon} size="md" tilt={-3} glow />
              <div>
                <h3 className="text-base font-bold tracking-tight text-white leading-tight">
                  {initialData?.id ? 'Edit Action Item' : 'Capture Action Item'}
                </h3>
                <span className="text-[10px] font-mono text-cyan-300 uppercase tracking-widest block">
                  SYS_V2 // STICKER BADGE INTEGRATED
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={closeTaskModal}
              className="p-1.5 text-stone-400 hover:text-white rounded-xl transition-colors hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Form Body */}
          <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
            {/* Title */}
            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-stone-300 mb-1">
                Task Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Read leader election invariants in Raft paper"
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-white/15 bg-black/40 text-white placeholder-stone-500 focus:outline-none focus:border-cyan-400"
                required
                autoFocus
              />
            </div>

            {/* Mechanics Switches */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <div
                onClick={() => handleUrgentToggle(!isUrgent)}
                className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 select-none ${
                  isUrgent
                    ? 'bg-rose-500/20 border-rose-500 text-rose-200 shadow-[0_0_15px_rgba(244,63,94,0.35)]'
                    : 'bg-white/5 border-white/10 text-stone-300 hover:bg-white/10'
                }`}
              >
                <div className={`p-2 rounded-xl mt-0.5 shrink-0 ${isUrgent ? 'bg-rose-500 text-white animate-pulse' : 'bg-white/10 text-stone-400'}`}>
                  <Flame className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider">
                      URGENT ACTION
                    </span>
                    <input
                      type="checkbox"
                      checked={isUrgent}
                      onChange={e => handleUrgentToggle(e.target.checked)}
                      onClick={e => e.stopPropagation()}
                      className="w-4 h-4 rounded text-rose-500 accent-rose-500"
                    />
                  </div>
                  <p className="text-[10px] text-stone-400 leading-tight mt-1">
                    Prioritizes task with crimson alert badge & glow.
                  </p>
                </div>
              </div>

              <div
                onClick={() => handleRoutineToggle(!isStandingRoutine)}
                className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 select-none ${
                  isStandingRoutine
                    ? 'bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 border-dashed border-2 border-cyan-400 text-cyan-200 shadow-sm'
                    : 'bg-white/5 border-white/10 text-stone-300 hover:bg-white/10'
                }`}
              >
                <div className={`p-2 rounded-xl mt-0.5 shrink-0 ${isStandingRoutine ? 'bg-gradient-to-br from-cyan-400 to-indigo-500 text-stone-950 font-bold' : 'bg-white/10 text-stone-400'}`}>
                  <Repeat className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-200">
                      STANDING ROUTINE
                    </span>
                    <input
                      type="checkbox"
                      checked={isStandingRoutine}
                      onChange={e => handleRoutineToggle(e.target.checked)}
                      onClick={e => e.stopPropagation()}
                      className="w-4 h-4 rounded text-cyan-400 accent-cyan-400"
                    />
                  </div>
                  <p className="text-[10px] text-stone-400 leading-tight mt-1">
                    Dashed outline indicating daily or regular check.
                  </p>
                </div>
              </div>
            </div>

            {/* Chunky Die-Cut Sticker Customizer Toggle */}
            <div className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowStickerPicker(!showStickerPicker)}
                className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <ChunkySticker shape={stickerShape} colorId={stickerColor} icon={stickerIcon} size="sm" tilt={3} />
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-300 block">
                      CUSTOMIZE STICKER BADGE
                    </span>
                    <span className="text-[10px] text-stone-400">
                      Shape, pastel hue & chunky ink graphic
                    </span>
                  </div>
                </div>
                {showStickerPicker ? <ChevronUp className="w-4 h-4 text-stone-400" /> : <ChevronDown className="w-4 h-4 text-stone-400" />}
              </button>

              {showStickerPicker && (
                <div className="p-3 border-t border-white/10 bg-black/40">
                  <StickerCustomizerPanel
                    shape={stickerShape}
                    colorId={stickerColor}
                    icon={stickerIcon}
                    onChange={(updates) => {
                      if (updates.shape) setStickerShape(updates.shape);
                      if (updates.colorId) setStickerColor(updates.colorId);
                      if (updates.icon) setStickerIcon(updates.icon);
                    }}
                  />
                </div>
              )}
            </div>

            {/* Priority & Category Glass Pills */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-stone-300 mb-1.5">
                  Priority
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'none', label: 'None', activeClass: 'bg-white/10 border-white/30 text-white' },
                      { id: 'low', label: 'Low', activeClass: 'bg-teal-500/25 border-teal-400 text-teal-200 shadow-sm' },
                      { id: 'medium', label: 'Medium', activeClass: 'bg-indigo-500/25 border-indigo-400 text-indigo-200 shadow-sm' },
                      { id: 'high', label: 'High 🔥', activeClass: 'bg-rose-500/25 border-rose-400 text-rose-200 shadow-sm' },
                    ] as const
                  ).map(p => {
                    const isSelected = priority === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPriority(p.id)}
                        className={`px-3 py-1 text-xs font-bold rounded-xl border transition-all ${
                          isSelected
                            ? `${p.activeClass} scale-102 font-extrabold`
                            : 'bg-white/5 border-white/10 text-stone-400 hover:bg-white/10 hover:text-stone-200'
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-stone-300 mb-1.5">
                  Category
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {['Personal', 'University', 'Work', 'Health', 'Faith', 'Business'].map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-2.5 py-0.5 text-[11px] font-semibold rounded-lg border transition-all ${
                        category === cat
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 font-bold'
                          : 'bg-white/5 border-white/10 text-stone-400 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  placeholder="Custom category..."
                  className="w-full text-xs px-3 py-2 rounded-xl border border-white/15 bg-black/40 text-white placeholder-stone-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {/* Due Date & Scheduled Date */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-stone-300 mb-1">
                  Due Date
                </label>
                <GlassDatePicker
                  value={dueDate}
                  onChange={setDueDate}
                  placeholder="Select due date..."
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-stone-300 mb-1">
                  Scheduled Date
                </label>
                <GlassDatePicker
                  value={scheduledDate}
                  onChange={setScheduledDate}
                  placeholder="Select scheduled date..."
                  className="w-full"
                />
              </div>
            </div>

            {/* Details */}
            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-stone-300 mb-1">
                Details & Context
              </label>
              <textarea
                value={details}
                onChange={e => setDetails(e.target.value)}
                rows={2}
                placeholder="References, steps, or requirements..."
                className="w-full text-xs p-3 rounded-xl border border-white/15 bg-black/40 text-white placeholder-stone-500 focus:outline-none resize-none"
              />
            </div>

            {/* Subtasks Checklist */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-stone-300">
                Checklist / Subtasks ({subtasks.filter(s => s.completed).length}/{subtasks.length})
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSubtaskTitle}
                  onChange={e => setNewSubtaskTitle(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSubtask();
                    }
                  }}
                  placeholder="Add a step... (Enter)"
                  className="flex-1 text-xs px-3 py-2 rounded-xl border border-white/15 bg-black/40 text-white placeholder-stone-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddSubtask}
                  className="px-3.5 py-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 rounded-xl transition-all"
                >
                  Add
                </button>
              </div>

              <div className="space-y-1 pt-1">
                {subtasks.map(st => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between p-2 rounded-xl bg-white/5 border border-white/5 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleSubtask(st.id)}
                        className="text-teal-400"
                      >
                        {st.completed ? (
                          <CheckSquare className="w-4 h-4 text-teal-400" />
                        ) : (
                          <Square className="w-4 h-4 text-stone-400" />
                        )}
                      </button>
                      <span className={`truncate font-medium ${st.completed ? 'line-through text-stone-500' : 'text-stone-200'}`}>
                        {st.title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeSubtask(st.id)}
                      className="p-1 text-stone-500 hover:text-rose-400"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Links */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-stone-400 mb-1">
                  Connect to Goal
                </label>
                <select
                  value={goalId}
                  onChange={e => setGoalId(e.target.value)}
                  className="w-full text-xs px-2.5 py-2 rounded-xl border border-white/15 bg-black/40 text-stone-200 font-medium focus:outline-none"
                >
                  <option value="" className="bg-stone-900">None</option>
                  {goals.map(g => (
                    <option key={g.id} value={g.id} className="bg-stone-900">{g.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-stone-400 mb-1">
                  Connect to Project
                </label>
                <select
                  value={projectId}
                  onChange={e => setProjectId(e.target.value)}
                  className="w-full text-xs px-2.5 py-2 rounded-xl border border-white/15 bg-black/40 text-stone-200 font-medium focus:outline-none"
                >
                  <option value="" className="bg-stone-900">None</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id} className="bg-stone-900">{p.title}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-white/10 bg-white/5 flex items-center justify-between">
            {initialData?.id ? (
              <button
                type="button"
                onClick={handleDelete}
                className="flex items-center gap-1.5 text-xs font-mono font-bold text-rose-400 hover:text-rose-300 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>DELETE</span>
              </button>
            ) : <div />}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={closeTaskModal}
                className="px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-stone-400 hover:text-white rounded-xl transition-colors hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 hover:from-indigo-600 hover:to-cyan-500 rounded-xl shadow-[0_4px_20px_rgba(99,102,241,0.35)] transition-transform hover:scale-105"
              >
                Save Task
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
export default TaskModal;
