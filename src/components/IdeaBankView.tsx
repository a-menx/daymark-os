import React, { useState, useMemo } from 'react';
import { useDaymark } from '../context/DaymarkContext';
import { Idea, IdeaArchetype, IdeaStage } from '../types';
import { ChunkySticker } from './ChunkySticker';
import { IdeaStudioModal } from './IdeaStudioModal';
import {
  Lightbulb,
  Plus,
  Trash2,
  Tag,
  Search,
  LayoutGrid,
  List,
  Sparkles,
  BookOpen,
  Feather,
  Briefcase,
  Calendar,
  CheckSquare,
} from 'lucide-react';

export const resolveArchetype = (idea: Idea): IdeaArchetype => {
  if (idea.archetype) return idea.archetype;
  if (idea.type === 'script') return 'content';
  if (idea.type === 'research' || idea.type === 'thought') return 'concept';
  if (idea.type === 'product' || idea.type === 'business') return 'business';
  return (idea.type as IdeaArchetype) || 'content';
};

const ARCHETYPE_CONFIG: Record<
  IdeaArchetype,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    colorClass: string;
    badgeClass: string;
    defaultSticker: { shape: any; colorId: string; icon: string };
  }
> = {
  content: {
    label: 'Content Creation',
    icon: Sparkles,
    colorClass: 'text-purple-300',
    badgeClass: 'bg-purple-500/15 text-purple-200 border-purple-500/30',
    defaultSticker: { shape: 'blob-scalloped', colorId: 'lavender', icon: 'sparkle' },
  },
  concept: {
    label: 'Deep Concept & Book',
    icon: BookOpen,
    colorClass: 'text-cyan-300',
    badgeClass: 'bg-gradient-to-r from-teal-500/20 via-cyan-500/10 to-sky-500/20 text-cyan-200 border-cyan-400/35',
    defaultSticker: { shape: 'squircle', colorId: 'butter', icon: 'book-open' },
  },
  poetry: {
    label: 'Poetry & Soul',
    icon: Feather,
    colorClass: 'text-rose-300',
    badgeClass: 'bg-rose-500/15 text-rose-200 border-rose-500/30',
    defaultSticker: { shape: 'blob-organic', colorId: 'bubblegum', icon: 'feather' },
  },
  business: {
    label: 'Business Venture',
    icon: Briefcase,
    colorClass: 'text-emerald-300',
    badgeClass: 'bg-emerald-500/15 text-emerald-200 border-emerald-500/30',
    defaultSticker: { shape: 'blob-wave', colorId: 'mint', icon: 'rocket' },
  },
};

const STAGE_LABELS: Record<IdeaStage, { label: string; class: string }> = {
  captured: { label: 'Captured', class: 'bg-stone-800 text-stone-300 border-stone-700' },
  developing: { label: 'Developing', class: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30' },
  ready: { label: 'Ready', class: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30' },
  archived: { label: 'Archived', class: 'bg-stone-900 text-stone-500 border-stone-800' },
};

export const IdeaBankView: React.FC = () => {
  const {
    ideas,
    saveIdea,
    deleteIdea,
    quickAddTask,
    openActivityModal,
    setActiveTab,
  } = useDaymark();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArchetype, setSelectedArchetype] = useState<string>('all');
  const [selectedStage, setSelectedStage] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Studio Modal State
  const [isStudioOpen, setIsStudioOpen] = useState(false);
  const [selectedIdea, setSelectedIdea] = useState<Idea | null>(null);

  const handleOpenNewIdea = () => {
    setSelectedIdea(null);
    setIsStudioOpen(true);
  };

  const handleOpenEditIdea = (idea: Idea) => {
    setSelectedIdea(idea);
    setIsStudioOpen(true);
  };

  const handleSaveIdea = async (ideaToSave: Idea) => {
    await saveIdea(ideaToSave);
  };

  const handleDeleteIdea = async (id: string) => {
    await deleteIdea(id);
  };

  const handleConvertToTask = async (idea: Idea) => {
    const taskTitle = idea.nextAction
      ? `${idea.title}: ${idea.nextAction}`
      : `Develop idea: ${idea.title}`;
    await quickAddTask(taskTitle);
    await saveIdea({ ...idea, status: 'developing' });
  };

  const handleScheduleOnTimeline = (idea: Idea) => {
    const description =
      idea.notes ||
      idea.hook ||
      idea.verseContent ||
      idea.coreQuote ||
      idea.whatIWinProblem ||
      '';
    openActivityModal({
      title: idea.title,
      description,
      stickerShape: idea.stickerShape || 'blob-round',
      stickerColor: idea.stickerColor || 'lavender',
      stickerIcon: idea.stickerIcon || 'sparkle',
    });
    setActiveTab('week');
  };

  // Filter ideas with accurate archetype resolution
  const filteredIdeas = useMemo(() => {
    return ideas.filter(idea => {
      const arch = resolveArchetype(idea);
      const matchesArchetype =
        selectedArchetype === 'all' || arch === selectedArchetype;

      const matchesStage =
        selectedStage === 'all' || (idea.status || 'captured') === selectedStage;

      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        idea.title.toLowerCase().includes(q) ||
        (idea.hook && idea.hook.toLowerCase().includes(q)) ||
        (idea.coreQuote && idea.coreQuote.toLowerCase().includes(q)) ||
        (idea.verseContent && idea.verseContent.toLowerCase().includes(q)) ||
        (idea.whatIWinProblem && idea.whatIWinProblem.toLowerCase().includes(q)) ||
        (idea.whatIWinUpside && idea.whatIWinUpside.toLowerCase().includes(q)) ||
        (idea.notes && idea.notes.toLowerCase().includes(q)) ||
        (idea.tags && idea.tags.some(t => t.toLowerCase().includes(q)));

      return matchesArchetype && matchesStage && matchesSearch;
    });
  }, [ideas, selectedArchetype, selectedStage, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Studio Header & Aurora 2-Color Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#8C705B]/20 dark:border-white/10 gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1A1614] dark:text-white">
              Adaptive Idea Studio
            </h2>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-400/30 font-bold">
              Stage 2 Chameleon
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#5C4D42] dark:text-stone-400 mt-1">
            4 shape-shifting creative workspaces: Content Scripts, Book Insights, Atmospheric Verse, and Business Venturing.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Grid / List view toggle */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-stone-900/80 border border-white/10">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'grid'
                  ? 'bg-stone-800 text-cyan-300 shadow-sm'
                  : 'text-stone-500 hover:text-stone-300'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'list'
                  ? 'bg-stone-800 text-cyan-300 shadow-sm'
                  : 'text-stone-500 hover:text-stone-300'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {/* Primary Action Button */}
          <button
            onClick={handleOpenNewIdea}
            className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-[#FAF6F2] bg-[#1E1916] hover:bg-[#332B26] border border-[#3A302A] dark:bg-gradient-to-r dark:from-indigo-500 dark:via-violet-500 dark:to-cyan-400 dark:hover:from-indigo-600 dark:hover:to-cyan-500 rounded-xl shadow-md transition-all transform hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>+ Capture Idea</span>
          </button>
        </div>
      </div>

      {/* Archetype Filter Tabs & Search Bar */}
      <div className="space-y-3">
        {/* Archetype Quick Filter Pills with accurate resolved counts */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedArchetype('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
              selectedArchetype === 'all'
                ? 'bg-[#1E1916] text-[#FAF6F2] border-[#3A302A] dark:bg-gradient-to-r dark:from-cyan-500/20 dark:to-indigo-500/20 dark:text-cyan-200 dark:border-cyan-400/50 shadow-sm'
                : 'bg-[#FAF6F2] text-[#524339] border-[#C8B3A0] dark:bg-stone-900/60 dark:text-stone-400 dark:border-white/10 hover:text-[#181310] dark:hover:text-stone-200'
            }`}
          >
            All Sparks ({ideas.length})
          </button>

          {(Object.keys(ARCHETYPE_CONFIG) as IdeaArchetype[]).map(arch => {
            const cfg = ARCHETYPE_CONFIG[arch];
            const Icon = cfg.icon;
            const isSelected = selectedArchetype === arch;
            const count = ideas.filter(i => resolveArchetype(i) === arch).length;
            return (
              <button
                key={arch}
                onClick={() => setSelectedArchetype(arch)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  isSelected
                    ? `${cfg.badgeClass} ring-1 ring-white/30 shadow-md scale-102`
                    : 'bg-[#FAF6F2] text-[#524339] border-[#C8B3A0] dark:bg-stone-900/60 dark:text-stone-400 dark:border-white/10 hover:text-[#181310] dark:hover:text-stone-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cfg.label}</span>
                <span className="text-[10px] opacity-70 font-mono">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Search & Stage Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#786455] dark:text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search sparks, scripts, quotes, matrix ideas, or tags..."
              className="w-full text-xs pl-9 pr-3.5 py-2.5 rounded-xl border border-[#C8B3A0] dark:border-white/10 bg-[#FAF6F2] dark:bg-stone-900/70 text-[#181310] dark:text-stone-100 placeholder-[#786455] dark:placeholder-stone-500 focus:outline-none focus:border-[#1E1916] shadow-xs"
            />
          </div>

          <select
            value={selectedStage}
            onChange={e => setSelectedStage(e.target.value)}
            className="text-xs px-3 py-2.5 rounded-xl border border-[#C8B3A0] dark:border-white/10 bg-[#FAF6F2] dark:bg-stone-900/70 text-[#181310] dark:text-stone-300 font-semibold focus:outline-none shrink-0 shadow-xs"
          >
            <option value="all">All Stages</option>
            <option value="captured">Captured (Raw Sparks)</option>
            <option value="developing">Developing (In Motion)</option>
            <option value="ready">Ready (Actionable)</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredIdeas.map(idea => {
            const arch = resolveArchetype(idea);
            const cfg = ARCHETYPE_CONFIG[arch] || ARCHETYPE_CONFIG.content;
            const Icon = cfg.icon;
            const stageDef = STAGE_LABELS[idea.status || 'captured'];

            const stickerShape = idea.stickerShape || cfg.defaultSticker.shape;
            const stickerColor = idea.stickerColor || cfg.defaultSticker.colorId;
            const stickerIcon = idea.stickerIcon || cfg.defaultSticker.icon;

            return (
              <div
                key={idea.id}
                onClick={() => handleOpenEditIdea(idea)}
                className="group relative p-5 rounded-3xl border border-[#C8B3A0] dark:border-white/12 bg-[#FAF6F2] dark:bg-[#1a1918]/90 hover:border-[#8C705B] dark:hover:border-cyan-400/40 transition-all duration-150 flex flex-col justify-between cursor-pointer shadow-sm hover:shadow-xl text-[#181310] dark:text-white"
              >
                <div className="space-y-3.5">
                  {/* Top Bar: Sticker + Archetype Badge + Stage */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <ChunkySticker
                        shape={stickerShape}
                        colorId={stickerColor}
                        icon={stickerIcon}
                        size="md"
                        tilt={-3}
                      />
                      <div>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border ${cfg.badgeClass}`}
                        >
                          <Icon className="w-3 h-3" />
                          <span>{cfg.label}</span>
                        </span>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md border ${stageDef.class}`}
                    >
                      {stageDef.label}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="font-extrabold text-sm sm:text-base text-[#181310] dark:text-white group-hover:text-amber-800 dark:group-hover:text-cyan-200 transition-colors tracking-tight line-clamp-2">
                    {idea.title}
                  </h3>

                  {/* Archetype Specific Rich Preview */}
                  {arch === 'content' && (
                    <div className="space-y-1.5 text-xs">
                      {idea.hook ? (
                        <p className="text-purple-200 font-medium italic line-clamp-2 bg-purple-950/30 p-2.5 rounded-xl border border-purple-500/25">
                          &quot;{idea.hook}&quot;
                        </p>
                      ) : idea.notes ? (
                        <p className="text-stone-300 line-clamp-2 leading-relaxed">{idea.notes}</p>
                      ) : null}
                      {idea.scriptCues && idea.scriptCues.length > 0 && (
                        <span className="text-[11px] font-mono text-stone-400 block">
                          🎬 {idea.scriptCues.length} script beat{idea.scriptCues.length > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  )}

                  {arch === 'concept' && (
                    <div className="space-y-1.5 text-xs">
                      {idea.sourceTitle && (
                        <p className="text-[11px] font-mono text-cyan-300 font-bold truncate">
                          📖 {idea.sourceTitle} {idea.sourceAuthor ? `· ${idea.sourceAuthor}` : ''}
                        </p>
                      )}
                      {idea.coreQuote ? (
                        <p className="text-cyan-100 font-serif italic border-l-2 border-cyan-400 pl-2.5 py-1 line-clamp-2 bg-cyan-950/20 rounded-r-lg">
                          &quot;{idea.coreQuote}&quot;
                        </p>
                      ) : idea.reflectionNotes ? (
                        <p className="text-stone-300 line-clamp-2 leading-relaxed">{idea.reflectionNotes}</p>
                      ) : null}
                    </div>
                  )}

                  {arch === 'poetry' && (
                    <div className="space-y-1.5 text-xs">
                      {idea.poetryMood && (
                        <span className="inline-block text-[10px] font-mono text-rose-300 uppercase px-2 py-0.5 rounded-md bg-rose-500/15 border border-rose-500/25">
                          Aura: {idea.poetryMood}
                        </span>
                      )}
                      {idea.verseContent ? (
                        <p className="text-stone-200 font-serif italic line-clamp-3 leading-relaxed text-center py-1">
                          {idea.verseContent}
                        </p>
                      ) : null}
                    </div>
                  )}

                  {arch === 'business' && (
                    <div className="space-y-2 text-xs">
                      {idea.whatIWinProblem ? (
                        <div className="bg-emerald-950/30 p-2.5 rounded-xl border border-emerald-500/25 text-emerald-200">
                          <span className="text-[10px] font-mono uppercase font-bold text-emerald-300 block">
                            The Pain:
                          </span>
                          <p className="line-clamp-2 leading-relaxed">{idea.whatIWinProblem}</p>
                        </div>
                      ) : idea.notes ? (
                        <p className="text-stone-300 line-clamp-2 leading-relaxed">{idea.notes}</p>
                      ) : null}
                      {idea.whatIWinUpside && (
                        <span className="text-[10px] font-mono text-stone-400 block truncate">
                          💎 Edge: {idea.whatIWinUpside}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Tags */}
                  {idea.tags && idea.tags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px] font-mono text-stone-400">
                      <Tag className="w-2.5 h-2.5 text-cyan-400" />
                      {idea.tags.map(t => (
                        <span key={t} className="bg-stone-800/80 px-2 py-0.5 rounded-md border border-white/5">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* 1-Click Promote Footer Bar with Soothing 2-Tone Glass Pills */}
                <div
                  className="pt-3.5 mt-3.5 border-t border-white/10 flex items-center justify-between gap-2"
                  onClick={e => e.stopPropagation()}
                >
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleConvertToTask(idea)}
                      className="px-2.5 py-1 text-[11px] font-bold text-emerald-200 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 hover:from-emerald-500/30 hover:to-teal-500/30 border border-emerald-400/40 rounded-xl flex items-center gap-1 transition-all shadow-sm"
                      title="Promote directly to Task board"
                    >
                      <CheckSquare className="w-3 h-3" />
                      <span>Task</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleScheduleOnTimeline(idea)}
                      className="px-2.5 py-1 text-[11px] font-bold text-sky-200 bg-gradient-to-r from-sky-500/20 to-indigo-500/20 hover:from-sky-500/30 hover:to-indigo-500/30 border border-sky-400/40 rounded-xl flex items-center gap-1 transition-all shadow-sm"
                      title="Schedule onto Week Timeline"
                    >
                      <Calendar className="w-3 h-3" />
                      <span>Timeline</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      if (window.confirm('Delete this idea spark?')) {
                        await handleDeleteIdea(idea.id);
                      }
                    }}
                    className="p-1.5 text-stone-500 hover:text-rose-400 transition-colors rounded-lg"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="space-y-2">
          {filteredIdeas.map(idea => {
            const arch = resolveArchetype(idea);
            const cfg = ARCHETYPE_CONFIG[arch] || ARCHETYPE_CONFIG.content;
            const stickerShape = idea.stickerShape || cfg.defaultSticker.shape;
            const stickerColor = idea.stickerColor || cfg.defaultSticker.colorId;
            const stickerIcon = idea.stickerIcon || cfg.defaultSticker.icon;

            return (
              <div
                key={idea.id}
                onClick={() => handleOpenEditIdea(idea)}
                className="p-3.5 rounded-2xl border border-[#C8B3A0] dark:border-white/12 bg-[#FAF6F2] dark:bg-[#1a1918]/90 hover:bg-[#EFE7DE] dark:hover:bg-[#252220] hover:border-[#8C705B] dark:hover:border-cyan-400/40 transition-colors flex items-center justify-between gap-4 cursor-pointer shadow-sm text-[#181310] dark:text-white"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ChunkySticker
                    shape={stickerShape}
                    colorId={stickerColor}
                    icon={stickerIcon}
                    size="sm"
                    tilt={-2}
                  />
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 ${cfg.badgeClass}`}
                  >
                    {cfg.label}
                  </span>
                  <div className="min-w-0">
                    <span className="font-bold text-xs sm:text-sm text-[#1A1614] dark:text-white block truncate">
                      {idea.title}
                    </span>
                    {idea.nextAction && (
                      <span className="text-[11px] text-[#C25E2E] dark:text-cyan-300 font-medium truncate block">
                        ⚡ Next: {idea.nextAction}
                      </span>
                    )}
                  </div>
                </div>

                <div
                  className="flex items-center gap-2 shrink-0"
                  onClick={e => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => handleConvertToTask(idea)}
                    className="px-2.5 py-1 text-xs font-bold text-emerald-200 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 hover:from-emerald-500/30 hover:to-teal-500/30 rounded-xl border border-emerald-400/40"
                  >
                    + Task
                  </button>
                  <button
                    type="button"
                    onClick={() => handleScheduleOnTimeline(idea)}
                    className="px-2.5 py-1 text-xs font-bold text-sky-200 bg-gradient-to-r from-sky-500/20 to-indigo-500/20 hover:from-sky-500/30 hover:to-indigo-500/30 rounded-xl border border-sky-400/40"
                  >
                    + Timeline
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (window.confirm('Delete this idea spark?')) {
                        await handleDeleteIdea(idea.id);
                      }
                    }}
                    className="p-1.5 text-stone-500 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {filteredIdeas.length === 0 && (
        <div className="p-12 text-center rounded-3xl border border-dashed border-white/15 bg-stone-900/40 text-stone-400 space-y-3">
          <Lightbulb className="w-10 h-10 mx-auto text-cyan-400/50" />
          <p className="font-extrabold text-base text-white">No Idea Sparks Found</p>
          <p className="text-xs text-stone-400 max-w-sm mx-auto">
            Ready to shape a new spark? Click below to open the Chameleon Idea Studio for scripts, deep concepts, poetry, or business ventures.
          </p>
          <button
            onClick={handleOpenNewIdea}
            className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-xl shadow-md"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>Open Chameleon Studio</span>
          </button>
        </div>
      )}

      {/* Full Shape-Shifting Chameleon Studio Modal */}
      <IdeaStudioModal
        isOpen={isStudioOpen}
        idea={selectedIdea}
        onClose={() => setIsStudioOpen(false)}
        onSave={handleSaveIdea}
        onDelete={handleDeleteIdea}
        onConvertToTask={handleConvertToTask}
        onScheduleOnTimeline={handleScheduleOnTimeline}
      />
    </div>
  );
};
