import React from 'react';
import { Activity, DayNote, Task } from '../types';
import { ChunkySticker } from './ChunkySticker';
import { getRecommendedSticker } from '../utils/stickerEngine';
import { formatDuration, timeToMinutes } from '../utils/dateUtils';
import {
  Clock,
  Plus,
  AlertTriangle,
  FileText,
  Trash2,
  Edit2,
  ChevronDown,
  ChevronUp,
  Check,
  Flame,
  Repeat,
} from 'lucide-react';

const FOLDER_TAB_COLORS = [
  'bg-[#DDD8D0] text-stone-800 border-stone-400/40 dark:bg-stone-800 dark:text-stone-200', // Mon
  'bg-[#CFD8DC] text-slate-800 border-slate-400/40 dark:bg-slate-800 dark:text-slate-200', // Tue
  'bg-[#D7CCC8] text-amber-900 border-amber-400/40 dark:bg-amber-950 dark:text-amber-200', // Wed
  'bg-[#C8E6C9] text-emerald-900 border-emerald-400/40 dark:bg-emerald-950 dark:text-emerald-200', // Thu
  'bg-[#FFE0B2] text-orange-900 border-orange-400/40 dark:bg-orange-950 dark:text-orange-200', // Fri
  'bg-[#E1BEE7] text-purple-900 border-purple-400/40 dark:bg-purple-950 dark:text-purple-200', // Sat
  'bg-[#F5F5F5] text-stone-900 border-stone-300 dark:bg-stone-900 dark:text-stone-100', // Sun
];

export interface DayFolderRowProps {
  dateStr: string;
  index: number;
  dayName: string;
  dayNumber: number;
  isToday: boolean;
  dayType: string;
  dayActs: Activity[];
  timelineHeight: number;
  isExpanded: boolean;
  hourMarkers: number[];
  startMinute: number;
  totalMinutes: number;
  nowLeftPercent: number | null;
  onSelectAndExpand: (dateStr: string) => void;
  onTimelineClick: (dateStr: string, e: React.MouseEvent<HTMLDivElement>) => void;
  children: React.ReactNode; // Timeline activity bubbles
  // Expanded bento props
  activeConflicts: any[];
  activeDayActs: Activity[];
  activeDayTasks: Task[];
  activeDayNote: DayNote | undefined;
  isEditingNote: boolean;
  setIsEditingNote: (editing: boolean) => void;
  dayNoteText: string;
  setDayNoteText: (text: string) => void;
  dayHighlightText: string;
  setDayHighlightText: (text: string) => void;
  onSaveNotes: () => void;
  quickTaskTitle: string;
  setQuickTaskTitle: (text: string) => void;
  onQuickTask: (e: React.FormEvent) => void;
  onOpenActivityModal: (initial?: Partial<Activity>) => void;
  onOpenTaskModal: (task?: Partial<Task>) => void;
  onToggleActivityComplete: (id: string, date?: string) => void;
  onToggleTaskStatus: (id: string) => void;
  onDeleteActivity: (id: string) => void;
  onDeleteTask: (id: string) => void;
  setRoutineToDelete: (item: { activity: Activity; targetDate: string } | null) => void;
}

export const DayFolderRow: React.FC<DayFolderRowProps> = React.memo(({
  dateStr,
  index,
  dayName,
  dayNumber,
  isToday,
  dayType,
  dayActs,
  timelineHeight,
  isExpanded,
  hourMarkers,
  startMinute,
  totalMinutes,
  nowLeftPercent,
  onSelectAndExpand,
  onTimelineClick,
  children,
  activeConflicts,
  activeDayActs,
  activeDayTasks,
  activeDayNote,
  isEditingNote,
  setIsEditingNote,
  dayNoteText,
  setDayNoteText,
  dayHighlightText,
  setDayHighlightText,
  onSaveNotes,
  quickTaskTitle,
  setQuickTaskTitle,
  onQuickTask,
  onOpenActivityModal,
  onOpenTaskModal,
  onToggleActivityComplete,
  onToggleTaskStatus,
  onDeleteActivity,
  onDeleteTask,
  setRoutineToDelete,
}) => {
  const tabStyle = FOLDER_TAB_COLORS[index % FOLDER_TAB_COLORS.length];

  return (
    <div
      className={`rounded-[28px] border transition-colors duration-200 overflow-hidden ${
        isExpanded
          ? 'bg-[#FAF6F2] dark:bg-[#1a1716]/95 border-[#C8B3A0] dark:border-amber-200/30 shadow-xl'
          : 'bg-[#FAF6F2] dark:bg-white/[0.04] border border-[#C8B3A0] dark:border-white/10 hover:border-[#8C705B] dark:hover:bg-white/[0.08] dark:hover:border-amber-200/25 transition-colors shadow-sm'
      }`}
    >
      {/* Stepped Folder Notch Header Bar */}
      <div className="flex flex-col md:flex-row items-stretch">
        {/* Left Folder Tab (Warm Stone-Bronze in Light Mode, Glass in Dark Mode) */}
        <div
          onClick={() => onSelectAndExpand(dateStr)}
          className={`w-full md:w-56 shrink-0 p-3.5 flex md:flex-col justify-between items-start cursor-pointer border-b md:border-b-0 md:border-r border-[#4A3E37] dark:border-white/10 transition-colors bg-[#3A302A] text-[#FAF6F2] dark:bg-white/[0.06] dark:text-white ${
            isExpanded ? 'brightness-110 dark:bg-white/[0.08]' : 'hover:brightness-105 dark:hover:bg-white/[0.04]'
          }`}
        >
          <div className="flex items-center gap-3">
            {/* Stepped Folder Tab Badge */}
            <div
              className="folder-tab-notch px-3 py-1 text-[11px] font-mono font-bold tracking-tight rounded-t-lg shadow-xs bg-[#241E1B] text-[#FAF6F2] border border-[#5A483E] dark:bg-stone-800 dark:text-stone-200"
            >
              CODE_00{index + 1}
            </div>

            {isToday && (
              <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded-full bg-amber-400 text-stone-950 uppercase tracking-widest shadow-xs">
                TODAY
              </span>
            )}
          </div>

          {/* Day Title & Editable Subtitle */}
          <div className="mt-1.5">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-lg font-black text-[#FAF6F2] dark:text-white leading-none">
                {dayNumber}
              </span>
              <span className="font-black text-xs uppercase tracking-wider text-[#FAF6F2] dark:text-stone-200">
                {dayName}
              </span>
            </div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#D5C2B2] dark:text-stone-300 block mt-0.5 font-bold">
              {dayType}
            </span>
          </div>

          {/* Activity Count & Toggle */}
          <div className="flex items-center justify-between w-full mt-2 font-mono text-[10px] text-[#D5C2B2] dark:text-stone-300 font-bold">
            <span>{dayActs.length} {dayActs.length === 1 ? 'BLOCK' : 'BLOCKS'}</span>
            <button
              className="text-[#FAF6F2] dark:text-white flex items-center gap-0.5 font-bold hover:underline"
            >
              <span>{isExpanded ? 'MINIMIZE' : 'EXPAND'}</span>
              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Right Horizontal Timeline Strip (Touch-scrollable on Mobile with min-w-[680px], Full width on Desktop) */}
        <div
          className="relative flex-1 overflow-x-auto snap-x touch-pan-x timeline-scroll select-none bg-[#F7F2EC] dark:bg-transparent"
          title="Click empty timeline slot to add activity"
        >
          <div
            onClick={(e) => onTimelineClick(dateStr, e)}
            className="relative min-w-[680px] md:min-w-0 w-full p-2 cursor-crosshair min-h-[58px]"
            style={{ height: `${timelineHeight}px` }}
          >
            {/* Subtle vertical hour guide lines + Mobile Inline Hour Ticks */}
            <div className="absolute inset-0 pointer-events-none flex">
              {hourMarkers.map((hour) => {
                const leftPercent = ((hour * 60 - startMinute) / totalMinutes) * 100;
                return (
                  <div
                    key={hour}
                    className="absolute top-0 bottom-0 w-[1px] border-r border-[#C8B3A0]/40 dark:border-white/10 border-dashed"
                    style={{ left: `${leftPercent}%` }}
                  >
                    <span className="md:hidden absolute top-0.5 -translate-x-1/2 font-mono text-[8px] font-bold text-stone-500/80 dark:text-stone-400/75 bg-[#F7F2EC]/80 dark:bg-stone-900/70 px-1 rounded">
                      {String(hour).padStart(2, '0')}:00
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Today Live Marker */}
            {isToday && nowLeftPercent !== null && (
              <div
                className="absolute top-0 bottom-0 z-20 pointer-events-none flex flex-col items-center"
                style={{ left: `${nowLeftPercent}%` }}
              >
                <div className="w-3 h-3 rounded-full bg-amber-500 ring-2 ring-white shadow-md animate-pulse" />
                <div className="w-[2px] h-full bg-amber-500" />
              </div>
            )}

            {/* Memoized Activity Bubbles */}
            {children}

            {dayActs.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-xs text-stone-600 dark:text-stone-400 font-mono tracking-wider font-bold">
                + CLICK TIMELINE TO SCHEDULE
              </div>
            )}
          </div>
        </div>
      </div>

      {/* EXPANDED BENTO SHOWCASE (When this Day Folder is Open) */}
      {isExpanded && (
        <div className="p-4 sm:p-6 border-t border-[#C8B3A0] dark:border-white/10 bg-[#EFE7DE] dark:bg-black/30 space-y-5 animate-in fade-in duration-200">
          {/* Scheduling Conflicts or Buffer Notice */}
          {activeConflicts.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-rose-500/20 border border-rose-500/50 text-rose-950 dark:text-rose-200 text-xs flex items-start gap-2.5 shadow-xs">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block uppercase tracking-wider font-mono">
                  CONFLICT_ALERT
                </span>
                {activeConflicts.map((c, idx) => (
                  <span key={idx} className="block mt-0.5">
                    "{c.title1}" overlaps with "{c.title2}" ({c.time})
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 2-Column Bento Sub-Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Column (7 Cols): Detailed Schedule List */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="font-bold uppercase tracking-widest text-[#181310] dark:text-stone-200 flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  <span>DETAILED_SCHEDULE ({activeDayActs.length})</span>
                </span>
                <button
                  onClick={() => onOpenActivityModal({ date: dateStr })}
                  className="font-bold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  + ADD BLOCK
                </button>
              </div>

              <div className="space-y-2">
                {activeDayActs.map((act) => {
                  const rec = getRecommendedSticker(act.category, act.isUrgent, act.isStandingRoutine);
                  const shape = act.stickerShape || rec.shape;
                  const color = act.stickerColor || rec.colorId;
                  const icon = act.stickerIcon || rec.iconKey;

                  return (
                    <div
                      key={act.id}
                      className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 shadow-xs transition-all ${
                        act.isUrgent
                          ? 'bg-rose-950/40 border-rose-500/70 shadow-[0_0_15px_rgba(239,68,68,0.25)]'
                          : act.isStandingRoutine
                          ? 'bg-[#FAF6F2] dark:bg-stone-800/70 border-dashed border-2 border-[#C8B3A0] dark:border-stone-600'
                          : act.completed
                          ? 'bg-[#E5D7C9]/60 dark:bg-stone-800/40 border-[#C8B3A0]/60 dark:border-stone-700'
                          : 'bg-[#FAF6F2] dark:bg-stone-800/90 border-[#C8B3A0] dark:border-white/20 shadow-sm'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          onClick={() => onToggleActivityComplete(act.id, dateStr)}
                          className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all shrink-0 ${
                            act.completed
                              ? 'bg-teal-600 border-teal-600 text-white shadow-xs'
                              : 'border-stone-400 hover:border-stone-900 dark:hover:border-white'
                          }`}
                        >
                          {act.completed && <Check className="w-3 h-3 stroke-[3]" />}
                        </button>

                        {/* Chunky Die-Cut Sticker */}
                        <ChunkySticker
                          shape={shape}
                          colorId={color}
                          icon={icon}
                          size="sm"
                          tilt={-3}
                          glow={act.isUrgent}
                        />

                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`text-xs sm:text-sm font-bold truncate ${
                                act.completed
                                  ? 'line-through text-stone-400'
                                  : 'text-stone-900 dark:text-white'
                              }`}
                            >
                              {act.title}
                            </span>
                            {act.isUrgent && (
                              <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-black bg-rose-600 text-white">
                                URGENT
                              </span>
                            )}
                            {act.isStandingRoutine && (
                              <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-black bg-amber-400/20 text-amber-300 border border-amber-300/40">
                                ROUTINE
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] font-mono text-stone-500 dark:text-stone-400 block mt-0.5">
                            {act.startTime} – {act.endTime} ({formatDuration(act.plannedDurationMinutes)})
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => onOpenActivityModal(act)}
                          className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-700/50"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (act.isStandingRoutine) {
                              setRoutineToDelete({ activity: act, targetDate: dateStr });
                            } else {
                              onDeleteActivity(act.id);
                            }
                          }}
                          className="p-1.5 text-stone-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {activeDayActs.length === 0 && (
                  <p className="text-xs text-stone-500 italic py-3 text-center">
                    No scheduled blocks for this date.
                  </p>
                )}
              </div>
            </div>

            {/* Right Column (5 Cols): Tasks & Notes Bento */}
            <div className="lg:col-span-5 space-y-4">
              {/* Daily Action Items (Tasks) */}
              <div className="p-4 rounded-2xl bg-[#FAF6F2] dark:bg-stone-800/80 border border-[#C8B3A0] dark:border-white/10 shadow-sm space-y-3">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="font-bold uppercase tracking-widest text-[#181310] dark:text-stone-200">
                    ACTION_ITEMS ({activeDayTasks.length})
                  </span>
                  <button
                    onClick={() => onOpenTaskModal({ scheduledDate: dateStr })}
                    className="font-bold text-indigo-700 dark:text-indigo-400 hover:underline"
                  >
                    + NEW TASK
                  </button>
                </div>

                {/* Inline Quick Task input */}
                <form onSubmit={onQuickTask} className="flex gap-1.5">
                  <input
                    type="text"
                    value={quickTaskTitle}
                    onChange={e => setQuickTaskTitle(e.target.value)}
                    placeholder="Quick add task..."
                    className="flex-1 text-xs px-2.5 py-1.5 rounded-lg border border-[#C8B3A0] dark:border-stone-600 bg-white dark:bg-stone-900 text-[#181310] dark:text-white focus:outline-none placeholder:text-stone-400"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-1.5 bg-[#1E1916] text-[#FAF6F2] hover:bg-[#332B26] dark:bg-white dark:text-stone-900 rounded-lg text-xs font-bold shadow-xs transition-colors"
                  >
                    Add
                  </button>
                </form>

                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {activeDayTasks.map(t => (
                    <div
                      key={t.id}
                      className="p-2 rounded-xl bg-white dark:bg-stone-900/50 border border-[#C8B3A0]/60 dark:border-stone-700 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <button
                          onClick={() => onToggleTaskStatus(t.id)}
                          className="shrink-0"
                        >
                          {t.status === 'done' ? (
                            <Check className="w-3.5 h-3.5 text-teal-600" />
                          ) : (
                            <div className="w-3.5 h-3.5 rounded border border-stone-400" />
                          )}
                        </button>
                        <span
                          className={`truncate font-medium ${
                            t.status === 'done' ? 'line-through text-stone-400' : 'text-[#181310] dark:text-white'
                          }`}
                        >
                          {t.title}
                        </span>
                      </div>
                      <button
                        onClick={() => onDeleteTask(t.id)}
                        className="text-stone-400 hover:text-rose-600 shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}

                  {activeDayTasks.length === 0 && (
                    <p className="text-xs text-stone-500 italic py-1">No tasks scheduled today.</p>
                  )}
                </div>
              </div>

              {/* Day Memo & Highlight Notes */}
              <div className="p-4 rounded-2xl bg-[#FAF6F2] dark:bg-stone-800/80 border border-[#C8B3A0] dark:border-white/10 shadow-sm space-y-2">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="font-bold uppercase tracking-widest text-[#181310] dark:text-stone-200 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-amber-500" />
                    <span>DAY_MEMO_ARCHIVE</span>
                  </span>
                  {!isEditingNote ? (
                    <button
                      onClick={() => {
                        setDayNoteText(activeDayNote?.notes || '');
                        setDayHighlightText(activeDayNote?.highlight || '');
                        setIsEditingNote(true);
                      }}
                      className="font-bold text-indigo-600 hover:underline"
                    >
                      EDIT
                    </button>
                  ) : (
                    <button
                      onClick={onSaveNotes}
                      className="font-bold text-teal-600 hover:underline"
                    >
                      SAVE
                    </button>
                  )}
                </div>

                {isEditingNote ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={dayHighlightText}
                      onChange={e => setDayHighlightText(e.target.value)}
                      placeholder="Key focus / highlight..."
                      className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-900 text-stone-900 dark:text-white focus:outline-none"
                    />
                    <textarea
                      value={dayNoteText}
                      onChange={e => setDayNoteText(e.target.value)}
                      placeholder="Daily observations & notes..."
                      rows={3}
                      className="w-full text-xs p-2.5 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-900 text-stone-900 dark:text-white focus:outline-none resize-none"
                    />
                  </div>
                ) : (
                  <div className="text-xs space-y-1">
                    {activeDayNote?.highlight && (
                      <p className="font-bold text-stone-900 dark:text-white">
                        ★ {activeDayNote.highlight}
                      </p>
                    )}
                    <p className="text-stone-600 dark:text-stone-300 leading-relaxed font-sans">
                      {activeDayNote?.notes || 'No notes logged for this date.'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

DayFolderRow.displayName = 'DayFolderRow';
