import React, { useState, useEffect } from 'react';
import { useDaymark } from '../context/DaymarkContext';
import { Activity, ActivityCategory, BackingShape } from '../types';
import { formatDuration, getDaysOfWeek, parseLocalDate, timeToMinutes } from '../utils/dateUtils';
import { getRecommendedSticker } from '../utils/stickerEngine';
import { StickerCustomizerPanel } from './StickerCustomizerPanel';
import { GlassDatePicker } from './GlassDatePicker';
import { ChunkySticker } from './ChunkySticker';
import {
  Clock,
  Calendar,
  X,
  Trash2,
  CheckCircle2,
  Flame,
  Repeat,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Zap,
  Plus,
  Copy,
  MoonStar,
} from 'lucide-react';

const CATEGORIES: ActivityCategory[] = [
  'University',
  'Work',
  'Shift',
  'Health',
  'Faith',
  'Business',
  'Personal',
  'Other',
];

interface RoutineSlot {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  category: ActivityCategory;
  stickerShape: BackingShape;
  stickerColor: string;
  stickerIcon: string;
}

const DEFAULT_PRAYER_SLOTS: RoutineSlot[] = [
  { id: 'fajr', name: 'Fajr Prayer', startTime: '05:30', endTime: '06:00', category: 'Faith', stickerShape: 'blob-wave', stickerColor: 'lavender', stickerIcon: 'moon-star' },
  { id: 'dhuhr', name: 'Dhuhr Prayer', startTime: '12:45', endTime: '13:15', category: 'Faith', stickerShape: 'blob-wave', stickerColor: 'lavender', stickerIcon: 'moon-star' },
  { id: 'asr', name: 'Asr Prayer', startTime: '15:45', endTime: '16:15', category: 'Faith', stickerShape: 'blob-wave', stickerColor: 'lavender', stickerIcon: 'moon-star' },
  { id: 'maghrib', name: 'Maghrib Prayer', startTime: '18:00', endTime: '18:30', category: 'Faith', stickerShape: 'blob-wave', stickerColor: 'lavender', stickerIcon: 'moon-star' },
  { id: 'isha', name: 'Isha Prayer', startTime: '19:45', endTime: '20:15', category: 'Faith', stickerShape: 'blob-wave', stickerColor: 'lavender', stickerIcon: 'moon-star' },
];

export const ActivityModal: React.FC = () => {
  const {
    activityModalState,
    closeActivityModal,
    saveActivity,
    saveActivities,
    deleteActivity,
    excludeRoutineDate,
    goals,
    projects,
    selectedDate,
    currentWeekMonday,
  } = useDaymark();

  const { isOpen, initialData } = activityModalState;

  const daysOfWeek = getDaysOfWeek(currentWeekMonday);

  // Tab mode: 'single' or 'batch-routine'
  const [modalMode, setModalMode] = useState<'single' | 'batch-routine'>('single');

  // Single Activity Form State
  const [id, setId] = useState<string>('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(selectedDate);
  const [selectedDays, setSelectedDays] = useState<string[]>([selectedDate]);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [category, setCategory] = useState<ActivityCategory>('University');
  const [completed, setCompleted] = useState(false);
  const [actualDurationMinutes, setActualDurationMinutes] = useState<number | undefined>(undefined);
  const [goalId, setGoalId] = useState<string>('');
  const [projectId, setProjectId] = useState<string>('');
  const [standingPrompt, setStandingPrompt] = useState<'save' | 'delete' | null>(null);

  const [isUrgent, setIsUrgent] = useState(false);
  const [isStandingRoutine, setIsStandingRoutine] = useState(false);
  const [stickerShape, setStickerShape] = useState<BackingShape>('blob-round');
  const [stickerColor, setStickerColor] = useState<string>('mint');
  const [stickerIcon, setStickerIcon] = useState<string>('sparkle');
  const [showStickerPicker, setShowStickerPicker] = useState(false);

  // Batch Routine Pack State
  const [routineSlots, setRoutineSlots] = useState<RoutineSlot[]>(DEFAULT_PRAYER_SLOTS);
  const [batchScope, setBatchScope] = useState<'all' | 'weekdays' | 'weekends'>('all');

  // 1-Click Duration Helper
  const setQuickDuration = (minutes: number) => {
    const [h, m] = startTime.split(':').map(Number);
    const totalMin = (h * 60 + m + minutes) % 1440;
    const newH = Math.floor(totalMin / 60);
    const newM = totalMin % 60;
    const newEnd = `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
    setEndTime(newEnd);
  };

  useEffect(() => {
    if (isOpen) {
      setModalMode('single');
      if (initialData?.id) {
        setId(initialData.id);
        setTitle(initialData.title || '');
        setDescription(initialData.description || '');
        const targetD = initialData.date || selectedDate;
        setDate(targetD);
        setSelectedDays([targetD]);
        setStartTime(initialData.startTime || '09:00');
        setEndTime(initialData.endTime || '10:00');
        setCategory(initialData.category || 'University');
        setCompleted(!!initialData.completed);
        setActualDurationMinutes(initialData.actualDurationMinutes);
        setGoalId(initialData.goalId || '');
        setProjectId(initialData.projectId || '');
        setIsUrgent(!!initialData.isUrgent);
        setIsStandingRoutine(!!initialData.isStandingRoutine);

        const rec = getRecommendedSticker(
          initialData.category || 'University',
          initialData.isUrgent,
          initialData.isStandingRoutine
        );
        setStickerShape(initialData.stickerShape || rec.shape);
        setStickerColor(initialData.stickerColor || rec.colorId);
        setStickerIcon(initialData.stickerIcon || rec.iconKey);
      } else {
        const newCat: ActivityCategory = initialData?.category || 'University';
        const rec = getRecommendedSticker(newCat, false, false);

        setId(`act_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`);
        setTitle(initialData?.title || '');
        setDescription(initialData?.description || '');
        const targetD = initialData?.date || selectedDate;
        setDate(targetD);
        setSelectedDays([targetD]);
        setStartTime(initialData?.startTime || '09:00');
        setEndTime(initialData?.endTime || '10:00');
        setCategory(newCat);
        setCompleted(false);
        setActualDurationMinutes(undefined);
        setGoalId(initialData?.goalId || '');
        setProjectId(initialData?.projectId || '');
        setIsUrgent(false);
        setIsStandingRoutine(false);
        setStickerShape(rec.shape);
        setStickerColor(rec.colorId);
        setStickerIcon(rec.iconKey);
      }
    }
  }, [isOpen, initialData, selectedDate]);

  // Multi-Day Day selection helpers
  const handleDateChange = (newDate: string) => {
    setDate(newDate);
    if (!selectedDays.includes(newDate)) {
      setSelectedDays([newDate]);
    }
  };

  const toggleDay = (dStr: string) => {
    if (selectedDays.includes(dStr)) {
      if (selectedDays.length === 1) return; // Keep at least one
      setSelectedDays(selectedDays.filter(d => d !== dStr));
    } else {
      setSelectedDays([...selectedDays, dStr].sort());
    }
  };

  const selectEveryDay = () => {
    setSelectedDays([...daysOfWeek]);
  };

  const selectWeekdays = () => {
    setSelectedDays(daysOfWeek.slice(0, 5));
  };

  const selectWeekends = () => {
    setSelectedDays(daysOfWeek.slice(5, 7));
  };

  // Auto-sync recommended sticker if user changes category and haven't explicitly opened custom picker
  const handleCategoryChange = (newCat: ActivityCategory) => {
    setCategory(newCat);
    if (!showStickerPicker) {
      const rec = getRecommendedSticker(newCat, isUrgent, isStandingRoutine);
      setStickerShape(rec.shape);
      setStickerColor(rec.colorId);
      setStickerIcon(rec.iconKey);
    }
  };

  const handleUrgentToggle = (checked: boolean) => {
    setIsUrgent(checked);
    if (checked) {
      setIsStandingRoutine(false);
      setStickerShape('starburst');
      setStickerColor('coral');
      setStickerIcon('flame');
    }
  };

  const handleRoutineToggle = (checked: boolean) => {
    setIsStandingRoutine(checked);
    if (checked) {
      setIsUrgent(false);
      setStickerShape('blob-wave');
      setStickerColor('butter');
      setStickerIcon('coffee-cup');
    }
  };

  if (!isOpen) return null;

  const startM = timeToMinutes(startTime);
  const endM = timeToMinutes(endTime);
  const plannedDuration = Math.max(1, endM - startM);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // If editing an existing standing routine, prompt the user
    if (initialData?.id && initialData?.isStandingRoutine) {
      setStandingPrompt('save');
      return;
    }

    await executeSave(false);
  };

  const executeSave = async (thisWeekOnly: boolean) => {
    // If multiple days selected and creating/cloning, batch save in single atomic update
    if (selectedDays.length > 1 && !thisWeekOnly) {
      const batch: Activity[] = selectedDays.map(d => ({
        id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 6)}_${d}`,
        title: title.trim(),
        description: description.trim() || undefined,
        date: d,
        startTime,
        endTime,
        category,
        completed: false,
        plannedDurationMinutes: plannedDuration,
        goalId: goalId || undefined,
        projectId: projectId || undefined,
        isUrgent,
        isStandingRoutine,
        stickerShape,
        stickerColor,
        stickerIcon,
      }));
      await saveActivities(batch);
      closeActivityModal();
      return;
    }

    const activityPayload: Activity = {
      id: thisWeekOnly ? `act_${Date.now()}_${Math.random().toString(36).substr(2, 4)}` : id,
      title: title.trim(),
      description: description.trim() || undefined,
      date: selectedDays[0] || date,
      startTime,
      endTime,
      category,
      completed,
      plannedDurationMinutes: plannedDuration,
      actualDurationMinutes: completed ? (actualDurationMinutes || plannedDuration) : undefined,
      goalId: goalId || undefined,
      projectId: projectId || undefined,
      taskId: initialData?.taskId,
      isUrgent,
      isStandingRoutine: thisWeekOnly ? false : isStandingRoutine,
      stickerShape,
      stickerColor,
      stickerIcon,
    };

    if (thisWeekOnly && initialData?.id) {
      // Exclude master routine on this specific date
      await excludeRoutineDate(initialData.id, date);
      // Save standalone override block for this week
      await saveActivity(activityPayload);
    } else {
      await saveActivity(activityPayload);
    }

    closeActivityModal();
  };

  const handleDuplicateToWholeWeek = async () => {
    const targetDays = daysOfWeek.filter(d => d !== date);
    const duplicates: Activity[] = targetDays.map(d => ({
      id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 6)}_${d}`,
      title: title.trim() || 'Activity',
      description: description.trim() || undefined,
      date: d,
      startTime,
      endTime,
      category,
      completed: false,
      plannedDurationMinutes: plannedDuration,
      goalId: goalId || undefined,
      projectId: projectId || undefined,
      isUrgent,
      isStandingRoutine,
      stickerShape,
      stickerColor,
      stickerIcon,
    }));
    await saveActivities(duplicates);
    closeActivityModal();
  };

  const handleDeleteClick = () => {
    if (initialData?.id && initialData?.isStandingRoutine) {
      setStandingPrompt('delete');
      return;
    }
    handlePermanentDelete();
  };

  const handlePermanentDelete = async () => {
    if (id) {
      await deleteActivity(id);
      closeActivityModal();
    }
  };

  const handleThisWeekDelete = async () => {
    if (id) {
      await deleteActivity(id, date);
      closeActivityModal();
    }
  };

  // Batch Routine / Prayer Pack actions
  const handleLoadPrayersPreset = () => {
    setRoutineSlots(DEFAULT_PRAYER_SLOTS);
  };

  const handleUpdateSlot = (slotId: string, field: 'name' | 'startTime' | 'endTime', val: string) => {
    setRoutineSlots(slots =>
      slots.map(s => (s.id === slotId ? { ...s, [field]: val } : s))
    );
  };

  const handleRemoveSlot = (slotId: string) => {
    if (routineSlots.length <= 1) return;
    setRoutineSlots(slots => slots.filter(s => s.id !== slotId));
  };

  const handleAddCustomSlot = () => {
    const newId = `slot_${Date.now()}`;
    setRoutineSlots(slots => [
      ...slots,
      {
        id: newId,
        name: 'Standing Routine Block',
        startTime: '10:00',
        endTime: '11:00',
        category: 'Personal',
        stickerShape: 'blob-wave',
        stickerColor: 'sky',
        stickerIcon: 'sparkle',
      },
    ]);
  };

  const handleStampBatchRoutine = async () => {
    const targetDays =
      batchScope === 'all'
        ? daysOfWeek
        : batchScope === 'weekdays'
        ? daysOfWeek.slice(0, 5)
        : daysOfWeek.slice(5, 7);

    const generatedBlocks: Activity[] = [];

    for (const d of targetDays) {
      for (const slot of routineSlots) {
        const sM = timeToMinutes(slot.startTime);
        const eM = timeToMinutes(slot.endTime);
        const dur = Math.max(15, eM - sM > 0 ? eM - sM : 60);

        generatedBlocks.push({
          id: `act_routine_${Date.now()}_${Math.random().toString(36).substring(2, 6)}_${d}`,
          title: slot.name,
          date: d,
          startTime: slot.startTime,
          endTime: slot.endTime,
          category: slot.category,
          completed: false,
          plannedDurationMinutes: dur,
          isStandingRoutine: true,
          stickerShape: slot.stickerShape,
          stickerColor: slot.stickerColor,
          stickerIcon: slot.stickerIcon,
        });
      }
    }

    await saveActivities(generatedBlocks);
    closeActivityModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-md">
      <div className="w-full max-w-lg max-h-[88vh] flex flex-col bg-stone-900/95 border border-white/20 text-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 backdrop-blur-2xl">
        {/* Header with Mode Switcher */}
        <div className="px-5 sm:px-6 py-3.5 border-b border-white/10 flex items-center justify-between bg-white/5 shrink-0">
          <div className="flex items-center gap-3">
            <ChunkySticker shape={stickerShape} colorId={stickerColor} icon={stickerIcon} size="md" tilt={-4} glow />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold tracking-tight text-white leading-tight">
                  {modalMode === 'batch-routine'
                    ? '⚡ Batch Routine & Prayer Pack'
                    : initialData?.id
                    ? 'Edit Activity Block'
                    : 'Schedule Activity Block'}
                </h3>
              </div>
              <span className="text-[10px] font-mono text-cyan-300 uppercase tracking-widest block">
                SYS_V2 // MULTI-DAY TACTILE SCHEDULER
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!initialData?.id && (
              <div className="flex items-center bg-black/40 p-1 rounded-xl border border-white/10">
                <button
                  type="button"
                  onClick={() => setModalMode('single')}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-all ${
                    modalMode === 'single'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 shadow-xs'
                      : 'text-stone-400 hover:text-white'
                  }`}
                >
                  Single
                </button>
                <button
                  type="button"
                  onClick={() => setModalMode('batch-routine')}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-all ${
                    modalMode === 'batch-routine'
                      ? 'bg-indigo-500/30 text-indigo-200 border border-indigo-400/50 shadow-xs'
                      : 'text-stone-400 hover:text-white'
                  }`}
                >
                  <Zap className="w-2.5 h-2.5 text-amber-300 fill-current" />
                  <span>Routines</span>
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={closeActivityModal}
              className="p-1.5 text-stone-400 hover:text-white rounded-xl transition-colors hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* MODE 1: Standard Single/Multi-Day Activity Form */}
        {modalMode === 'single' && (
          <form onSubmit={handleSubmit} className="flex flex-col max-h-[88vh] overflow-hidden">
            {/* Form Body */}
            <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
              {/* Title */}
              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-stone-300 mb-1">
                  Activity Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Distributed Systems Lab Review"
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-white/15 bg-black/40 text-white placeholder-stone-500 focus:outline-none focus:border-cyan-400"
                  required
                  autoFocus
                />
              </div>

              {/* Mechanics Switches: Urgent Pulse vs Standing Routine */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {/* Urgent Activity Switch */}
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
                        URGENT EVENT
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
                      Pulses with a vibrant crimson-red neon glow on the timeline.
                    </p>
                  </div>
                </div>

                {/* Standing Routine Switch */}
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
                      Displays with a distinct dashed glass border & recurring multi-week styling.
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
                        CUSTOMIZE CHUNKY STICKER BADGE
                      </span>
                      <span className="text-[10px] text-stone-400">
                        Vinyl die-cut rim, candy pastel & chunky ink stroke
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

              {/* Category */}
              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-stone-300 mb-1.5">
                  Category
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map(c => {
                    const isSelected = category === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => handleCategoryChange(c)}
                        className={`px-3 py-1 text-xs font-bold rounded-xl border transition-all ${
                          isSelected
                            ? 'bg-gradient-to-r from-indigo-500/30 to-cyan-500/30 border-cyan-400 text-white shadow-sm scale-102'
                            : 'bg-white/5 border-white/10 text-stone-300 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Date & Tactile Multi-Day Selector Bar */}
              <div className="space-y-2.5">
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-stone-300 mb-1">
                    Primary Date
                  </label>
                  <GlassDatePicker
                    value={date}
                    onChange={handleDateChange}
                    placeholder="Select activity date..."
                    className="w-full"
                  />
                </div>

                {/* Tactile "Apply to Days" Selector Bar */}
                <div className="p-3 rounded-2xl bg-black/40 border border-white/12 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Apply to Days ({selectedDays.length} Selected)</span>
                    </label>

                    {/* Quick-Toggle Pills */}
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={selectEveryDay}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold transition-all ${
                          selectedDays.length === 7
                            ? 'bg-cyan-500 text-stone-950 shadow-sm'
                            : 'bg-white/10 text-stone-300 hover:bg-white/20'
                        }`}
                      >
                        [Every Day (Mon–Sun)]
                      </button>
                      <button
                        type="button"
                        onClick={selectWeekdays}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold transition-all ${
                          selectedDays.length === 5 && daysOfWeek.slice(0, 5).every(d => selectedDays.includes(d))
                            ? 'bg-cyan-500 text-stone-950 shadow-sm'
                            : 'bg-white/10 text-stone-300 hover:bg-white/20'
                        }`}
                      >
                        [Weekdays]
                      </button>
                      <button
                        type="button"
                        onClick={selectWeekends}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold transition-all ${
                          selectedDays.length === 2 && daysOfWeek.slice(5, 7).every(d => selectedDays.includes(d))
                            ? 'bg-cyan-500 text-stone-950 shadow-sm'
                            : 'bg-white/10 text-stone-300 hover:bg-white/20'
                        }`}
                      >
                        [Weekends]
                      </button>
                    </div>
                  </div>

                  {/* Individual Day Toggles [M] [T] [W] [T] [F] [S] [S] */}
                  <div className="grid grid-cols-7 gap-1.5 pt-0.5">
                    {daysOfWeek.map((dStr, idx) => {
                      const isSelected = selectedDays.includes(dStr);
                      const dayLetters = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
                      const dayNumber = parseLocalDate(dStr).getDate();
                      return (
                        <button
                          key={dStr}
                          type="button"
                          onClick={() => toggleDay(dStr)}
                          className={`py-1.5 px-1 rounded-xl text-center flex flex-col items-center justify-center transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-gradient-to-b from-cyan-400 to-indigo-500 text-stone-950 font-black shadow-md scale-102 ring-1 ring-cyan-300'
                              : 'bg-white/5 hover:bg-white/10 text-stone-400 border border-white/5'
                          }`}
                          title={`${dStr} (${dayLetters[idx]})`}
                        >
                          <span className="text-xs font-bold leading-none">{dayLetters[idx]}</span>
                          <span className="text-[9px] font-mono opacity-80 mt-0.5 leading-none">{dayNumber}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Exact Start & End Times + 1-Click Duration Chips */}
              <div className="space-y-2">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-stone-300 mb-1">
                      Start Time
                    </label>
                    <input
                      type="time"
                      value={startTime}
                      onChange={e => setStartTime(e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-xl border border-white/15 bg-black/40 text-white font-mono font-medium focus:outline-none focus:border-cyan-400"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-stone-300 mb-1">
                      End Time
                    </label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={e => setEndTime(e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-xl border border-white/15 bg-black/40 text-white font-mono font-medium focus:outline-none focus:border-cyan-400"
                      required
                    />
                  </div>

                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-stone-300 mb-1">
                      Duration
                    </label>
                    <div className="px-3 py-2 rounded-xl bg-white/10 text-xs font-mono font-bold text-cyan-300 border border-white/10 text-center">
                      {formatDuration(plannedDuration)}
                    </div>
                  </div>
                </div>

                {/* 1-Click Duration Chips */}
                <div className="flex items-center gap-1.5 pt-0.5">
                  <span className="text-[10px] font-mono text-stone-400 uppercase font-bold">Quick:</span>
                  {[
                    { label: '⚡ 30m', min: 30 },
                    { label: '🎯 1h', min: 60 },
                    { label: '🧠 90m', min: 90 },
                    { label: '🔥 2h', min: 120 },
                  ].map(chip => (
                    <button
                      key={chip.min}
                      type="button"
                      onClick={() => setQuickDuration(chip.min)}
                      className="px-2.5 py-1 text-[11px] font-mono font-bold rounded-lg bg-gradient-to-r from-cyan-500/10 to-indigo-500/10 hover:from-cyan-500/20 hover:to-indigo-500/20 border border-cyan-400/30 text-cyan-200 transition-colors"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Completion & Actual Time Spent */}
              <div className="p-3.5 rounded-2xl border border-white/10 bg-black/30 space-y-3">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={completed}
                    onChange={e => setCompleted(e.target.checked)}
                    className="w-4 h-4 rounded text-teal-400 accent-teal-400"
                  />
                  <span className="text-xs font-bold text-white">
                    Mark as Completed
                  </span>
                </label>

                {completed && (
                  <div className="flex items-center gap-3">
                    <label className="block text-[11px] font-mono text-stone-400">
                      Actual Time Spent:
                    </label>
                    <input
                      type="number"
                      value={actualDurationMinutes ?? plannedDuration}
                      onChange={e => setActualDurationMinutes(Number(e.target.value))}
                      min={1}
                      className="w-24 text-xs px-3 py-1.5 rounded-lg border border-white/15 bg-black/50 text-white font-mono font-semibold focus:outline-none"
                    />
                    <span className="text-xs text-cyan-300 font-mono">
                      {formatDuration(actualDurationMinutes ?? plannedDuration)}
                    </span>
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-stone-300 mb-1">
                  Description / Notes
                </label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={2}
                  placeholder="Details, location, room number, or links..."
                  className="w-full text-xs p-3 rounded-xl border border-white/15 bg-black/40 text-white placeholder-stone-500 focus:outline-none resize-none"
                />
              </div>

              {/* Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-stone-400 mb-1">
                    Connect to Goal
                  </label>
                  <select
                    value={goalId}
                    onChange={e => setGoalId(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-white/15 bg-black/40 text-stone-200 font-medium focus:outline-none"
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
                    className="w-full text-xs px-3 py-2 rounded-xl border border-white/15 bg-black/40 text-stone-200 font-medium focus:outline-none"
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
              <div className="flex items-center gap-2">
                {initialData?.id ? (
                  <>
                    <button
                      type="button"
                      onClick={handleDeleteClick}
                      className="flex items-center gap-1.5 text-xs font-mono font-bold text-rose-400 hover:text-rose-300 transition-colors cursor-pointer mr-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>DELETE</span>
                    </button>

                    {/* Duplicate to Whole Week Button */}
                    <button
                      type="button"
                      onClick={handleDuplicateToWholeWeek}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-400/40 bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-200 text-xs font-bold transition-all shadow-xs cursor-pointer"
                      title="Stamp this activity across all 7 days of the current week"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Duplicate to Whole Week</span>
                    </button>
                  </>
                ) : null}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeActivityModal}
                  className="px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-stone-400 hover:text-white rounded-xl transition-colors hover:bg-white/5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 hover:from-indigo-600 hover:to-cyan-500 rounded-xl shadow-[0_4px_20px_rgba(99,102,241,0.35)] transition-transform hover:scale-105 cursor-pointer"
                >
                  {selectedDays.length > 1
                    ? `Save Activity (${selectedDays.length} Days)`
                    : 'Save Activity'}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* MODE 2: 1-Click Batch Routine / Prayer Pack Generator */}
        {modalMode === 'batch-routine' && (
          <div className="flex flex-col max-h-[88vh] overflow-hidden">
            <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-500/20 via-purple-500/15 to-cyan-500/20 border border-indigo-400/30 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MoonStar className="w-4 h-4 text-cyan-300" />
                    <span className="font-bold text-xs text-white">
                      Instant Routine & Prayer Pack Generator
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleLoadPrayersPreset}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-cyan-300 border border-cyan-400/30 text-[10px] font-mono font-bold transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <span>🕌 Reset to 5 Daily Prayers Preset</span>
                  </button>
                </div>
                <p className="text-[11px] text-stone-300 leading-relaxed">
                  Pre-configured with <strong className="text-white">Faith</strong> category, <strong className="text-white">Lilac Cloud</strong> candy vinyl sticker, and <strong className="text-white">moon-star</strong> glyphs. Adjust times below and stamp all 5 across the week in 1 click!
                </p>
              </div>

              {/* Scope Selection */}
              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-stone-300 mb-1.5">
                  Stamp Routine Scope
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setBatchScope('all')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      batchScope === 'all'
                        ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white border-cyan-300 shadow-sm'
                        : 'bg-white/5 border-white/10 text-stone-300 hover:bg-white/10'
                    }`}
                  >
                    Entire Week (7 Days)
                  </button>
                  <button
                    type="button"
                    onClick={() => setBatchScope('weekdays')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      batchScope === 'weekdays'
                        ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white border-cyan-300 shadow-sm'
                        : 'bg-white/5 border-white/10 text-stone-300 hover:bg-white/10'
                    }`}
                  >
                    Weekdays (5 Days)
                  </button>
                  <button
                    type="button"
                    onClick={() => setBatchScope('weekends')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      batchScope === 'weekends'
                        ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white border-cyan-300 shadow-sm'
                        : 'bg-white/5 border-white/10 text-stone-300 hover:bg-white/10'
                    }`}
                  >
                    Weekends (2 Days)
                  </button>
                </div>
              </div>

              {/* Slots List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-mono font-bold uppercase tracking-wider text-stone-300">
                    Configured Routine Slots ({routineSlots.length})
                  </label>
                  <button
                    type="button"
                    onClick={handleAddCustomSlot}
                    className="text-[11px] font-mono font-bold text-cyan-300 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Custom Slot</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {routineSlots.map(slot => (
                    <div
                      key={slot.id}
                      className="p-3 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 flex-1 min-w-0">
                        <ChunkySticker shape={slot.stickerShape} colorId={slot.stickerColor} icon={slot.stickerIcon} size="xs" />
                        <input
                          type="text"
                          value={slot.name}
                          onChange={e => handleUpdateSlot(slot.id, 'name', e.target.value)}
                          className="text-xs font-bold bg-transparent text-white border-b border-white/20 focus:border-cyan-400 focus:outline-none flex-1 min-w-[120px]"
                        />
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <input
                          type="time"
                          value={slot.startTime}
                          onChange={e => handleUpdateSlot(slot.id, 'startTime', e.target.value)}
                          className="text-xs font-mono px-2 py-1 rounded-lg bg-stone-900 border border-white/20 text-white focus:outline-none"
                        />
                        <span className="text-stone-500 text-xs">→</span>
                        <input
                          type="time"
                          value={slot.endTime}
                          onChange={e => handleUpdateSlot(slot.id, 'endTime', e.target.value)}
                          className="text-xs font-mono px-2 py-1 rounded-lg bg-stone-900 border border-white/20 text-white focus:outline-none"
                        />
                        {routineSlots.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveSlot(slot.id)}
                            className="p-1 text-stone-500 hover:text-rose-400 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Batch Footer */}
            <div className="px-6 py-4 border-t border-white/10 bg-white/5 flex items-center justify-between">
              <span className="text-xs font-mono text-cyan-300">
                Will stamp {routineSlots.length * (batchScope === 'all' ? 7 : batchScope === 'weekdays' ? 5 : 2)} activity blocks
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setModalMode('single')}
                  className="px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-stone-400 hover:text-white rounded-xl transition-colors hover:bg-white/5 cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleStampBatchRoutine}
                  className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 hover:from-indigo-600 hover:to-cyan-500 rounded-xl shadow-[0_4px_20px_rgba(99,102,241,0.35)] transition-transform hover:scale-105 flex items-center gap-2 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 fill-current" />
                  <span>
                    Stamp {routineSlots.length * (batchScope === 'all' ? 7 : batchScope === 'weekdays' ? 5 : 2)} Routine Blocks
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Standing Routine Override vs Permanent Choice Modal */}
        {standingPrompt && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-100">
            <div className="w-full max-w-sm rounded-3xl bg-stone-900 border border-white/20 p-5 text-white shadow-2xl space-y-4">
              <div className="flex items-center gap-3">
                <ChunkySticker shape="blob-wave" colorId="sky" icon="coffee-cup" size="md" />
                <div>
                  <h4 className="font-bold text-sm text-white">
                    {standingPrompt === 'save' ? 'Update Standing Routine' : 'Delete Standing Routine'}
                  </h4>
                  <p className="text-[11px] text-cyan-300 font-mono">"{title}"</p>
                </div>
              </div>

              <p className="text-xs text-stone-300 leading-relaxed">
                {standingPrompt === 'save'
                  ? 'Apply your modifications only to this specific week, or update the permanent routine for all weeks?'
                  : 'Remove this recurring routine only for this specific week, or delete it permanently from all weeks?'}
              </p>

              <div className="space-y-2 pt-1">
                {standingPrompt === 'save' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => executeSave(true)}
                      className="w-full p-3 text-xs font-bold rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-all text-left flex items-center justify-between"
                    >
                      <div>
                        <span className="block font-bold">This Week Only ({date})</span>
                        <span className="text-[10px] text-stone-400 font-normal">
                          Detaches an override block just for this week
                        </span>
                      </div>
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 uppercase">
                        ONE WEEK
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => executeSave(false)}
                      className="w-full p-3 text-xs font-bold rounded-xl bg-gradient-to-r from-indigo-500/25 to-cyan-500/25 hover:from-indigo-500/35 hover:to-cyan-500/35 text-cyan-200 border border-cyan-400/40 transition-all text-left flex items-center justify-between"
                    >
                      <div>
                        <span className="block font-bold">All Occurrences (Permanent)</span>
                        <span className="text-[10px] text-stone-400 font-normal">
                          Updates recurring master schedule across all weeks
                        </span>
                      </div>
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-400/30 text-cyan-200 uppercase">
                        ALL WEEKS
                      </span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleThisWeekDelete}
                      className="w-full p-3 text-xs font-bold rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-all text-left flex items-center justify-between"
                    >
                      <div>
                        <span className="block font-bold">Skip This Week Only ({date})</span>
                        <span className="text-[10px] text-stone-400 font-normal">
                          Leaves all other weeks untouched
                        </span>
                      </div>
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 uppercase">
                        OVERRIDE
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handlePermanentDelete}
                      className="w-full p-3 text-xs font-bold rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/40 transition-all text-left flex items-center justify-between"
                    >
                      <div>
                        <span className="block font-bold text-rose-300">Delete Entire Series</span>
                        <span className="text-[10px] text-stone-400 font-normal">
                          Permanently deletes from past and future weeks
                        </span>
                      </div>
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-rose-500/30 text-rose-200 uppercase">
                        PERMANENT
                      </span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setStandingPrompt(null)}
                  className="w-full py-2 text-xs font-semibold rounded-xl text-stone-400 hover:text-white transition-colors text-center cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityModal;