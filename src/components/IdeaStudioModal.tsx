import React, { useState, useEffect } from 'react';
import {
  Idea,
  IdeaArchetype,
  IdeaStage,
  IdeaReferenceLink,
  ContentScriptRow,
  BusinessMatrixCell,
  FlowNode,
  IdeaModularBlock,
  IdeaModularBlockType,
  IdeaChecklistItem,
  PoetryMood,
  BackingShape,
} from '../types';
import { ChunkySticker } from './ChunkySticker';
import { StickerCustomizerPanel } from './StickerCustomizerPanel';
import {
  BACKING_SHAPE_PATHS,
  PALETTE_COLORS,
  STICKER_ICONS,
} from '../utils/stickerEngine';
import {
  X,
  Plus,
  Trash2,
  Sparkles,
  BookOpen,
  Feather,
  Briefcase,
  ExternalLink,
  CheckSquare,
  ArrowRight,
  Flame,
  Moon,
  Heart,
  Compass,
  Clock,
  Layers,
  Sliders,
  Calendar,
  Check,
  ChevronUp,
  ChevronDown,
  Quote,
  Table as TableIcon,
  GitBranch,
  Link2,
} from 'lucide-react';

export interface IdeaStudioModalProps {
  isOpen: boolean;
  idea: Idea | null;
  onClose: () => void;
  onSave: (idea: Idea) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onConvertToTask?: (idea: Idea) => Promise<void>;
  onScheduleOnTimeline?: (idea: Idea) => void;
}

const ARCHETYPES: {
  id: IdeaArchetype;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  tagline: string;
  badgeColor: string;
  activeBorder: string;
}[] = [
  {
    id: 'content',
    label: 'Content Creation',
    icon: Sparkles,
    tagline: 'Hook, 2-column script, visual cues, reference links',
    badgeColor: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    activeBorder: 'border-purple-400 ring-2 ring-purple-500/20',
  },
  {
    id: 'concept',
    label: 'Deep Concept & Book',
    icon: BookOpen,
    tagline: 'Source, highlighted principle, reflection & synthesis',
    badgeColor: 'bg-gradient-to-r from-teal-500/20 via-cyan-500/10 to-sky-500/20 text-cyan-300 border-cyan-400/35',
    activeBorder: 'border-cyan-400 ring-2 ring-cyan-500/20',
  },
  {
    id: 'poetry',
    label: 'Poetry & Soul',
    icon: Feather,
    tagline: 'Atmospheric mood aura, centered verse canvas, feeling notes',
    badgeColor: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    activeBorder: 'border-rose-400 ring-2 ring-rose-500/20',
  },
  {
    id: 'business',
    label: 'Business Venture',
    icon: Briefcase,
    tagline: 'What I Win value box, matrix table, visual flow nodes',
    badgeColor: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    activeBorder: 'border-emerald-400 ring-2 ring-emerald-500/20',
  },
];

const POETRY_MOODS: {
  id: PoetryMood;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  glowBg: string;
  accentText: string;
}[] = [
  { id: 'stillness', label: 'Stillness', icon: Moon, glowBg: 'from-sky-950/40 via-stone-900/60 to-stone-950/80', accentText: 'text-sky-300' },
  { id: 'fire', label: 'Fire', icon: Flame, glowBg: 'from-amber-950/40 via-stone-900/60 to-stone-950/80', accentText: 'text-amber-400' },
  { id: 'melancholy', label: 'Melancholy', icon: Moon, glowBg: 'from-purple-950/40 via-stone-900/60 to-stone-950/80', accentText: 'text-purple-300' },
  { id: 'gratitude', label: 'Gratitude', icon: Heart, glowBg: 'from-emerald-950/40 via-stone-900/60 to-stone-950/80', accentText: 'text-emerald-300' },
  { id: 'wonder', label: 'Wonder', icon: Compass, glowBg: 'from-fuchsia-950/40 via-stone-900/60 to-stone-950/80', accentText: 'text-fuchsia-300' },
  { id: 'nostalgia', label: 'Nostalgia', icon: Clock, glowBg: 'from-orange-950/40 via-stone-900/60 to-stone-950/80', accentText: 'text-orange-300' },
];

export const IdeaStudioModal: React.FC<IdeaStudioModalProps> = ({
  isOpen,
  idea,
  onClose,
  onSave,
  onDelete,
  onConvertToTask,
  onScheduleOnTimeline,
}) => {
  // Local isolated state
  const [title, setTitle] = useState('');
  const [archetype, setArchetype] = useState<IdeaArchetype>('content');
  const [stage, setStage] = useState<IdeaStage>('captured');
  const [category, setCategory] = useState('Personal');
  const [tagsInput, setTagsInput] = useState('');
  const [nextAction, setNextAction] = useState('');

  // Chunky Sticker Badge State
  const [stickerShape, setStickerShape] = useState<BackingShape>('blob-round');
  const [stickerColor, setStickerColor] = useState('mint');
  const [stickerIcon, setStickerIcon] = useState('sparkle');
  const [showStickerPicker, setShowStickerPicker] = useState(false);

  // Archetype 1: Content Creation
  const [hook, setHook] = useState('');
  const [refLinks, setRefLinks] = useState<IdeaReferenceLink[]>([]);
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [newLinkTitle, setNewLinkTitle] = useState('');
  const [scriptCues, setScriptCues] = useState<ContentScriptRow[]>([
    { id: '1', spokenAudio: '', visualCue: '' },
  ]);

  // Archetype 2: Deep Concept & Book
  const [sourceTitle, setSourceTitle] = useState('');
  const [sourceAuthor, setSourceAuthor] = useState('');
  const [sourceContext, setSourceContext] = useState('');
  const [coreQuote, setCoreQuote] = useState('');
  const [reflectionNotes, setReflectionNotes] = useState('');

  // Archetype 3: Poetry
  const [poetryMood, setPoetryMood] = useState<PoetryMood>('stillness');
  const [verseContent, setVerseContent] = useState('');
  const [emotionalCatalyst, setEmotionalCatalyst] = useState('');

  // Archetype 4: Business
  const [whatIWinProblem, setWhatIWinProblem] = useState('');
  const [whatIWinUpside, setWhatIWinUpside] = useState('');
  const [whatIWinFirstTest, setWhatIWinFirstTest] = useState('');
  const [matrixHeaders, setMatrixHeaders] = useState<string[]>(['Option / Competitor', 'Key Feature', 'Advantage', 'Friction']);
  const [matrixRows, setMatrixRows] = useState<BusinessMatrixCell[]>([
    { rowLabel: 'Daymark OS', values: ['Horizontal Timeline', 'Tactile + Chunky Vinyl', 'Low Friction'] },
    { rowLabel: 'Traditional Tool', values: ['Vertical Grid', 'Digital Coldness', 'Complex Setup'] },
  ]);
  const [flowNodes, setFlowNodes] = useState<FlowNode[]>([
    { id: '1', label: '1. Discovery & Spark', description: 'Raw concept capture from daily insight' },
    { id: '2', label: '2. Low-Friction Test', description: 'Run 48hr prototype or mini outline' },
    { id: '3', label: '3. Full Deployment', description: 'Scale to production or weekly routine' },
  ]);

  // Modular Blocks
  const [modularBlocks, setModularBlocks] = useState<IdeaModularBlock[]>([]);
  const [newChecklistInputs, setNewChecklistInputs] = useState<Record<string, string>>({});
  const [newBlockLinkTitle, setNewBlockLinkTitle] = useState<Record<string, string>>({});
  const [newBlockLinkUrl, setNewBlockLinkUrl] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  // Initialize modal state on open or idea change
  useEffect(() => {
    if (!isOpen) return;

    if (idea) {
      setTitle(idea.title || '');
      const legacyArchetypeMap: Record<string, IdeaArchetype> = {
        content: 'content',
        script: 'content',
        business: 'business',
        product: 'business',
        research: 'concept',
        thought: 'concept',
      };
      setArchetype(idea.archetype || (idea.type ? legacyArchetypeMap[idea.type] : 'content') || 'content');
      setStage(idea.status || 'captured');
      setCategory(idea.category || 'Personal');
      setTagsInput(idea.tags?.join(', ') || '');
      setNextAction(idea.nextAction || '');

      setStickerShape(idea.stickerShape || 'blob-round');
      setStickerColor(idea.stickerColor || 'mint');
      setStickerIcon(idea.stickerIcon || 'sparkle');

      // Archetype 1
      setHook(idea.hook || '');
      setRefLinks(idea.referenceLinks || []);
      setScriptCues(
        idea.scriptCues && idea.scriptCues.length > 0
          ? idea.scriptCues
          : [{ id: '1', spokenAudio: '', visualCue: '' }]
      );

      // Archetype 2
      setSourceTitle(idea.sourceTitle || '');
      setSourceAuthor(idea.sourceAuthor || '');
      setSourceContext(idea.sourceContext || '');
      setCoreQuote(idea.coreQuote || '');
      setReflectionNotes(idea.reflectionNotes || idea.notes || '');

      // Archetype 3
      setPoetryMood(idea.poetryMood || 'stillness');
      setVerseContent(idea.verseContent || idea.notes || '');
      setEmotionalCatalyst(idea.emotionalCatalyst || '');

      // Archetype 4
      setWhatIWinProblem(idea.whatIWinProblem || '');
      setWhatIWinUpside(idea.whatIWinUpside || '');
      setWhatIWinFirstTest(idea.whatIWinFirstTest || '');
      if (idea.matrixHeaders && idea.matrixHeaders.length > 0) {
        setMatrixHeaders(idea.matrixHeaders);
      }
      if (idea.matrixRows && idea.matrixRows.length > 0) {
        setMatrixRows(idea.matrixRows);
      }
      if (idea.flowNodes && idea.flowNodes.length > 0) {
        setFlowNodes(idea.flowNodes);
      }

      setModularBlocks(idea.modularBlocks || []);
    } else {
      // Defaults for brand new spark
      setTitle('');
      setArchetype('content');
      setStage('captured');
      setCategory('Personal');
      setTagsInput('');
      setNextAction('');
      setStickerShape('blob-round');
      setStickerColor('mint');
      setStickerIcon('sparkle');
      setHook('');
      setRefLinks([]);
      setScriptCues([{ id: '1', spokenAudio: '', visualCue: '' }]);
      setSourceTitle('');
      setSourceAuthor('');
      setSourceContext('');
      setCoreQuote('');
      setReflectionNotes('');
      setPoetryMood('stillness');
      setVerseContent('');
      setEmotionalCatalyst('');
      setWhatIWinProblem('');
      setWhatIWinUpside('');
      setWhatIWinFirstTest('');
      setMatrixHeaders(['Option / Competitor', 'Key Feature', 'Advantage', 'Friction']);
      setMatrixRows([
        { rowLabel: 'Daymark OS', values: ['Horizontal Timeline', 'Tactile + Chunky Vinyl', 'Low Friction'] },
        { rowLabel: 'Alternative', values: ['Vertical Grid', 'Cold Interface', 'High Overhead'] },
      ]);
      setFlowNodes([
        { id: '1', label: '1. Spark', description: 'Raw concept capture from daily insight' },
        { id: '2', label: '2. 48hr Test', description: 'Run prototype or outline' },
        { id: '3', label: '3. Full Launch', description: 'Deploy into regular routine' },
      ]);
      setModularBlocks([]);
    }
  }, [isOpen, idea]);

  if (!isOpen) return null;

  const activeMoodDef = POETRY_MOODS.find(m => m.id === poetryMood) || POETRY_MOODS[0];

  // Ref Link Actions (Archetype 1)
  const handleAddRefLink = () => {
    if (!newLinkUrl.trim()) return;
    const item: IdeaReferenceLink = {
      id: `link_${Date.now()}`,
      title: newLinkTitle.trim() || newLinkUrl.trim(),
      url: newLinkUrl.trim(),
    };
    setRefLinks([...refLinks, item]);
    setNewLinkUrl('');
    setNewLinkTitle('');
  };

  const handleRemoveRefLink = (id: string) => {
    setRefLinks(refLinks.filter(l => l.id !== id));
  };

  // Script Cue Actions (Archetype 1)
  const handleAddScriptRow = () => {
    setScriptCues([
      ...scriptCues,
      { id: `cue_${Date.now()}`, spokenAudio: '', visualCue: '' },
    ]);
  };

  const handleUpdateScriptRow = (id: string, field: 'spokenAudio' | 'visualCue', val: string) => {
    setScriptCues(scriptCues.map(c => (c.id === id ? { ...c, [field]: val } : c)));
  };

  const handleRemoveScriptRow = (id: string) => {
    if (scriptCues.length <= 1) return;
    setScriptCues(scriptCues.filter(c => c.id !== id));
  };

  // Matrix Actions (Archetype 4)
  const handleAddMatrixRow = () => {
    setMatrixRows([
      ...matrixRows,
      { rowLabel: `Option ${matrixRows.length + 1}`, values: new Array(matrixHeaders.length - 1).fill('') },
    ]);
  };

  const handleUpdateMatrixCell = (rowIndex: number, cellIndex: number, val: string) => {
    const updated = [...matrixRows];
    if (cellIndex === -1) {
      updated[rowIndex].rowLabel = val;
    } else {
      const vals = [...updated[rowIndex].values];
      vals[cellIndex] = val;
      updated[rowIndex].values = vals;
    }
    setMatrixRows(updated);
  };

  // Flow Nodes Actions (Archetype 4)
  const handleAddFlowNode = () => {
    setFlowNodes([
      ...flowNodes,
      {
        id: `node_${Date.now()}`,
        label: `${flowNodes.length + 1}. Next Phase`,
        description: '',
      },
    ]);
  };

  const handleUpdateFlowNode = (id: string, field: 'label' | 'description', val: string) => {
    setFlowNodes(flowNodes.map(n => (n.id === id ? { ...n, [field]: val } : n)));
  };

  const handleRemoveFlowNode = (id: string) => {
    setFlowNodes(flowNodes.filter(n => n.id !== id));
  };

  // Modular Blocks Toolbar & Handlers
  const handleAddModularBlock = (type: IdeaModularBlockType) => {
    const newBlock: IdeaModularBlock = {
      id: `block_${Date.now()}`,
      type,
      title:
        type === 'checklist'
          ? 'Execution Checklist'
          : type === 'links'
          ? 'Reference Link Library'
          : type === 'quote'
          ? 'Key Excerpt & Principle'
          : type === 'table'
          ? 'Mini Matrix Table'
          : type === 'flow'
          ? 'Flow Funnel Chain'
          : 'Freeform Notes',
      content: '',
      items:
        type === 'checklist'
          ? [
              { id: '1', text: 'Define the first actionable deliverable', completed: false },
              { id: '2', text: 'Outline core constraints and risks', completed: false },
            ]
          : undefined,
      links: [],
      quoteSource: '',
      headers: type === 'table' ? ['Category', 'Benchmark', 'Target'] : undefined,
      rows: type === 'table' ? [{ rowLabel: 'Speed', values: ['300ms', '<100ms'] }] : undefined,
      flowNodes:
        type === 'flow'
          ? [
              { id: '1', label: '1. Phase Alpha', description: 'Kickoff validation' },
              { id: '2', label: '2. Phase Beta', description: 'Core feature delivery' },
            ]
          : undefined,
    };
    setModularBlocks([...modularBlocks, newBlock]);
  };

  const handleMoveBlock = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= modularBlocks.length) return;
    const updated = [...modularBlocks];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);
    setModularBlocks(updated);
  };

  const handleRemoveModularBlock = (id: string) => {
    setModularBlocks(modularBlocks.filter(b => b.id !== id));
  };

  // Modular Checklist handlers
  const handleToggleChecklistItem = (blockId: string, itemId: string) => {
    setModularBlocks(
      modularBlocks.map(b => {
        if (b.id !== blockId || !b.items) return b;
        return {
          ...b,
          items: b.items.map(it => (it.id === itemId ? { ...it, completed: !it.completed } : it)),
        };
      })
    );
  };

  const handleUpdateChecklistItemText = (blockId: string, itemId: string, text: string) => {
    setModularBlocks(
      modularBlocks.map(b => {
        if (b.id !== blockId || !b.items) return b;
        return {
          ...b,
          items: b.items.map(it => (it.id === itemId ? { ...it, text } : it)),
        };
      })
    );
  };

  const handleRemoveChecklistItem = (blockId: string, itemId: string) => {
    setModularBlocks(
      modularBlocks.map(b => {
        if (b.id !== blockId || !b.items) return b;
        return {
          ...b,
          items: b.items.filter(it => it.id !== itemId),
        };
      })
    );
  };

  const handleAddChecklistItem = (blockId: string) => {
    const text = (newChecklistInputs[blockId] || '').trim();
    if (!text) return;
    setModularBlocks(
      modularBlocks.map(b => {
        if (b.id !== blockId) return b;
        const items = b.items || [];
        return {
          ...b,
          items: [...items, { id: `item_${Date.now()}`, text, completed: false }],
        };
      })
    );
    setNewChecklistInputs({ ...newChecklistInputs, [blockId]: '' });
  };

  // Modular Link handlers
  const handleAddBlockLink = (blockId: string) => {
    const url = (newBlockLinkUrl[blockId] || '').trim();
    const linkTitle = (newBlockLinkTitle[blockId] || '').trim() || url;
    if (!url) return;
    setModularBlocks(
      modularBlocks.map(b => {
        if (b.id !== blockId) return b;
        const currentLinks = b.links || [];
        return {
          ...b,
          links: [...currentLinks, { id: `link_${Date.now()}`, title: linkTitle, url }],
        };
      })
    );
    setNewBlockLinkUrl({ ...newBlockLinkUrl, [blockId]: '' });
    setNewBlockLinkTitle({ ...newBlockLinkTitle, [blockId]: '' });
  };

  const handleRemoveBlockLink = (blockId: string, linkId: string) => {
    setModularBlocks(
      modularBlocks.map(b => {
        if (b.id !== blockId || !b.links) return b;
        return {
          ...b,
          links: b.links.filter(l => l.id !== linkId),
        };
      })
    );
  };

  // Build the complete Idea payload
  const buildCurrentIdea = (): Idea => {
    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    return {
      id: idea?.id || `idea_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      title: title.trim() || 'Untitled Idea Spark',
      archetype,
      category,
      status: stage,
      tags,
      nextAction: nextAction.trim() || undefined,
      createdAt: idea?.createdAt || new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString(),

      stickerShape,
      stickerColor,
      stickerIcon,

      // Archetype 1
      hook: hook.trim() || undefined,
      referenceLinks: refLinks,
      scriptCues,

      // Archetype 2
      sourceTitle: sourceTitle.trim() || undefined,
      sourceAuthor: sourceAuthor.trim() || undefined,
      sourceContext: sourceContext.trim() || undefined,
      coreQuote: coreQuote.trim() || undefined,
      reflectionNotes: reflectionNotes.trim() || undefined,

      // Archetype 3
      poetryMood,
      verseContent: verseContent.trim() || undefined,
      emotionalCatalyst: emotionalCatalyst.trim() || undefined,

      // Archetype 4
      whatIWinProblem: whatIWinProblem.trim() || undefined,
      whatIWinUpside: whatIWinUpside.trim() || undefined,
      whatIWinFirstTest: whatIWinFirstTest.trim() || undefined,
      matrixHeaders,
      matrixRows,
      flowNodes,

      modularBlocks,
      notes:
        reflectionNotes ||
        verseContent ||
        hook ||
        whatIWinProblem ||
        title,
      links: refLinks.map(l => l.url),
    };
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setTitle('Untitled Idea Spark');
    }
    setIsSaving(true);
    try {
      const fullIdea = buildCurrentIdea();
      await onSave(fullIdea);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  const handlePromoteToTask = async () => {
    const fullIdea = buildCurrentIdea();
    if (onConvertToTask) {
      await onConvertToTask(fullIdea);
      onClose();
    }
  };

  const handleScheduleTimeline = () => {
    const fullIdea = buildCurrentIdea();
    if (onScheduleOnTimeline) {
      onScheduleOnTimeline(fullIdea);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      {/* Smoked Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-stone-950/80 backdrop-blur-md transition-opacity"
      />

      {/* Main Studio Shell */}
      <div
        className={`relative w-full max-w-4xl max-h-[88vh] flex flex-col rounded-3xl border border-white/20 shadow-2xl overflow-hidden z-10 transition-colors duration-500 bg-[#1c1b1a]/95 text-stone-100 ${
          archetype === 'poetry' ? `bg-gradient-to-b ${activeMoodDef.glowBg}` : ''
        }`}
      >
        {/* Top Floating Bar: Chunky Sticker Badge + Title + Archetype Tabs */}
        <div className="px-6 pt-6 pb-4 border-b border-white/10 shrink-0 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5 flex-1 min-w-0">
              {/* Chunky Sticker Trigger */}
              <button
                type="button"
                onClick={() => setShowStickerPicker(!showStickerPicker)}
                className="relative group focus:outline-none"
                title="Click to customize chunky sticker badge"
              >
                <ChunkySticker
                  shape={stickerShape}
                  colorId={stickerColor}
                  icon={stickerIcon}
                  size="lg"
                  tilt={-4}
                  glow={true}
                />
                <span className="absolute -bottom-1 -right-1 p-1 bg-stone-900 border border-white/30 rounded-full text-[9px] text-cyan-300 opacity-80 group-hover:opacity-100 transition-opacity">
                  <Sliders className="w-2.5 h-2.5" />
                </span>
              </button>

              <div className="flex-1 min-w-0">
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Spark Title (e.g. Asymmetric Thinking, The 4-Hour Script...)"
                  className="w-full text-lg sm:text-xl font-bold bg-transparent border-none text-white placeholder-stone-500 focus:outline-none focus:ring-0 tracking-tight"
                />
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 font-bold">
                    STAGE:
                  </span>
                  <select
                    value={stage}
                    onChange={e => setStage(e.target.value as IdeaStage)}
                    className="text-[11px] font-semibold bg-stone-800/80 border border-white/15 text-stone-200 rounded-lg px-2.5 py-0.5 focus:outline-none"
                  >
                    <option value="captured">Captured (Raw Spark)</option>
                    <option value="developing">Developing (In Progress)</option>
                    <option value="ready">Ready (Actionable)</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-stone-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Collapsible Sticker Customizer Accordion */}
          {showStickerPicker && (
            <div className="p-4 rounded-2xl bg-stone-900/95 border border-white/15 transition-all">
              <StickerCustomizerPanel
                shape={stickerShape}
                colorId={stickerColor}
                icon={stickerIcon}
                onClose={() => setShowStickerPicker(false)}
                onChange={(u) => {
                  if (u.shape) setStickerShape(u.shape);
                  if (u.colorId) setStickerColor(u.colorId);
                  if (u.icon) setStickerIcon(u.icon);
                }}
                title="Idea Spark Die-Cut Badge Customizer"
              />
            </div>
          )}

          {/* 4 Adaptive "Chameleon" Archetype Tabs (Ocean Teal for Concept) */}
          <div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ARCHETYPES.map(arc => {
                const Icon = arc.icon;
                const isActive = archetype === arc.id;
                return (
                  <button
                    key={arc.id}
                    type="button"
                    onClick={() => setArchetype(arc.id)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all text-left ${
                      isActive
                        ? `${arc.badgeColor} ${arc.activeBorder} shadow-lg font-bold scale-[1.02]`
                        : 'bg-stone-900/60 border-white/10 text-stone-400 hover:text-stone-200 hover:border-white/20'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <div className="min-w-0">
                      <span className="block text-xs truncate">{arc.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Scrollable Adaptive Studio Workspace */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* ARCHETYPE 1: CONTENT CREATION */}
          {archetype === 'content' && (
            <div className="space-y-6">
              {/* The Hook Banner with Airy Glass Wash */}
              <div className="p-5 rounded-2xl border border-purple-500/30 bg-gradient-to-br from-white/[0.07] via-white/[0.02] to-purple-500/[0.08] shadow-inner space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-purple-300">
                  <Sparkles className="w-4 h-4" />
                  <span>THE SCROLL-STOPPING HOOK (FIRST 3 SECONDS / HEADLINE)</span>
                </div>
                <textarea
                  value={hook}
                  onChange={e => setHook(e.target.value)}
                  placeholder="e.g. Most people plan their day vertically—and that's why they burn out by 3pm..."
                  rows={2}
                  className="w-full text-sm p-3 rounded-xl bg-stone-900/70 border border-white/10 text-white placeholder-stone-500 focus:outline-none focus:border-purple-400 leading-relaxed"
                />
              </div>

              {/* Inspiration & Reference Links */}
              <div className="p-5 rounded-2xl border border-white/15 bg-gradient-to-br from-white/[0.07] via-white/[0.02] to-indigo-500/[0.06] shadow-inner space-y-3">
                <span className="text-xs font-mono uppercase text-stone-300 font-bold block">
                  Inspiration & Reference Links
                </span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newLinkTitle}
                    onChange={e => setNewLinkTitle(e.target.value)}
                    placeholder="Reference label (e.g. Ali Abdaal breakdown)"
                    className="w-1/3 text-xs px-3 py-2 rounded-xl bg-stone-900/80 border border-white/10 text-white focus:outline-none focus:border-purple-400"
                  />
                  <input
                    type="url"
                    value={newLinkUrl}
                    onChange={e => setNewLinkUrl(e.target.value)}
                    placeholder="https://youtube.com/..."
                    className="flex-1 text-xs px-3 py-2 rounded-xl bg-stone-900/80 border border-white/10 text-white focus:outline-none focus:border-purple-400"
                  />
                  <button
                    type="button"
                    onClick={handleAddRefLink}
                    className="px-3.5 py-2 rounded-xl bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 border border-purple-500/30 text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>

                {refLinks.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {refLinks.map(l => (
                      <div
                        key={l.id}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-900/90 border border-purple-400/30 text-xs text-purple-300 shadow-sm"
                      >
                        <ExternalLink className="w-3 h-3 text-purple-400" />
                        <a href={l.url} target="_blank" rel="noreferrer" className="hover:underline font-medium">
                          {l.title}
                        </a>
                        <button
                          type="button"
                          onClick={() => handleRemoveRefLink(l.id)}
                          className="text-stone-500 hover:text-rose-400 ml-1"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 2-Column Script & Visual Cues Editor */}
              <div className="p-5 rounded-2xl border border-white/15 bg-gradient-to-br from-white/[0.07] via-white/[0.02] to-indigo-500/[0.06] shadow-inner space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase text-stone-300 font-bold">
                    2-Column Script & Visual Cues
                  </span>
                  <button
                    type="button"
                    onClick={handleAddScriptRow}
                    className="text-xs font-bold text-purple-300 hover:text-purple-200 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Cue Row</span>
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="grid grid-cols-12 gap-3 text-[10px] font-mono uppercase text-stone-400 px-2 font-bold">
                    <div className="col-span-7">Spoken Audio / Voiceover / Talking Points</div>
                    <div className="col-span-4">Visual B-Roll / Camera / On-Screen Text</div>
                    <div className="col-span-1 text-right">Del</div>
                  </div>

                  {scriptCues.map((cue, idx) => (
                    <div key={cue.id} className="grid grid-cols-12 gap-3 items-start">
                      <div className="col-span-7">
                        <textarea
                          value={cue.spokenAudio}
                          onChange={e => handleUpdateScriptRow(cue.id, 'spokenAudio', e.target.value)}
                          placeholder={`Beat ${idx + 1}: What you say...`}
                          rows={2}
                          className="w-full text-xs p-2.5 rounded-xl bg-stone-900/80 border border-white/10 text-white placeholder-stone-600 focus:outline-none focus:border-purple-400 leading-relaxed"
                        />
                      </div>
                      <div className="col-span-4">
                        <textarea
                          value={cue.visualCue}
                          onChange={e => handleUpdateScriptRow(cue.id, 'visualCue', e.target.value)}
                          placeholder="Zoom in, show timeline UI..."
                          rows={2}
                          className="w-full text-xs p-2.5 rounded-xl bg-stone-900/80 border border-white/10 text-stone-300 placeholder-stone-600 focus:outline-none focus:border-purple-400 leading-relaxed"
                        />
                      </div>
                      <div className="col-span-1 flex justify-end pt-2">
                        <button
                          type="button"
                          onClick={() => handleRemoveScriptRow(cue.id)}
                          disabled={scriptCues.length <= 1}
                          className="p-1 text-stone-500 hover:text-rose-400 disabled:opacity-20"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ARCHETYPE 2: DEEP CONCEPT & BOOK INSIGHT (OCEAN TEAL-TO-SKY BLUE) */}
          {archetype === 'concept' && (
            <div className="space-y-6">
              {/* Origin / Source Banner */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-5 rounded-2xl border border-cyan-400/35 bg-gradient-to-br from-white/[0.07] via-cyan-500/[0.04] to-teal-500/[0.08] shadow-inner">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-cyan-300 font-bold mb-1">
                    Book / Source Title
                  </label>
                  <input
                    type="text"
                    value={sourceTitle}
                    onChange={e => setSourceTitle(e.target.value)}
                    placeholder="e.g. Antifragile, Thinking in Bets"
                    className="w-full text-xs px-3 py-2 rounded-xl bg-stone-900/80 border border-white/10 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-cyan-300 font-bold mb-1">
                    Author / Thinker / Speaker
                  </label>
                  <input
                    type="text"
                    value={sourceAuthor}
                    onChange={e => setSourceAuthor(e.target.value)}
                    placeholder="e.g. Nassim Nicholas Taleb"
                    className="w-full text-xs px-3 py-2 rounded-xl bg-stone-900/80 border border-white/10 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-cyan-300 font-bold mb-1">
                    Chapter / Page / Timestamp
                  </label>
                  <input
                    type="text"
                    value={sourceContext}
                    onChange={e => setSourceContext(e.target.value)}
                    placeholder="e.g. Chapter 4, p. 89"
                    className="w-full text-xs px-3 py-2 rounded-xl bg-stone-900/80 border border-white/10 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              {/* Core Quote / Principle Callout */}
              <div className="relative p-5 rounded-2xl bg-stone-900/90 border-l-4 border-cyan-400 border-t border-r border-b border-white/10 space-y-2 shadow-inner">
                <div className="text-[10px] font-mono uppercase text-cyan-300 font-bold flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>CORE QUOTE / FOUNDATIONAL PRINCIPLE</span>
                </div>
                <textarea
                  value={coreQuote}
                  onChange={e => setCoreQuote(e.target.value)}
                  placeholder="&quot;Wind extinguishes a candle and energizes fire. You want to be the fire and wish for the wind.&quot;"
                  rows={3}
                  className="w-full text-sm italic font-serif p-2 bg-transparent border-none text-cyan-100 placeholder-stone-500 focus:outline-none focus:ring-0 leading-relaxed"
                />
              </div>

              {/* Personal Reflection & Synthesis */}
              <div className="p-5 rounded-2xl border border-white/15 bg-gradient-to-br from-white/[0.07] via-white/[0.02] to-cyan-500/[0.06] shadow-inner space-y-2">
                <span className="text-xs font-mono uppercase text-stone-300 font-bold block">
                  Personal Synthesis: What I Think & How It Applies
                </span>
                <textarea
                  value={reflectionNotes}
                  onChange={e => setReflectionNotes(e.target.value)}
                  placeholder="Deconstruct this idea: Why does it resonate? How does it transform my current schedule, career strategy, or daily focus?"
                  rows={5}
                  className="w-full text-xs p-3 rounded-xl bg-stone-900/70 border border-white/10 text-white placeholder-stone-500 focus:outline-none focus:border-cyan-400 leading-relaxed"
                />
              </div>
            </div>
          )}

          {/* ARCHETYPE 3: POETRY & ATMOSPHERIC EXPRESSION */}
          {archetype === 'poetry' && (
            <div className="space-y-6">
              {/* Mood Aura Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase text-rose-300 font-bold">
                    Emotional Aura & Tone
                  </span>
                  <span className="text-[11px] font-serif italic text-stone-400">
                    Active Tint: {activeMoodDef.label}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {POETRY_MOODS.map(m => {
                    const Icon = m.icon;
                    const isSelected = poetryMood === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPoetryMood(m.id)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
                          isSelected
                            ? 'bg-rose-500/20 border-rose-400 text-rose-200 font-bold shadow-md scale-105'
                            : 'bg-stone-900/60 border-white/10 text-stone-400 hover:text-stone-200'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Centered Verse Canvas */}
              <div className="p-6 rounded-3xl bg-stone-950/60 border border-white/15 shadow-inner">
                <textarea
                  value={verseContent}
                  onChange={e => setVerseContent(e.target.value)}
                  placeholder="The morning arrives in quiet grey,
The kettle murmurs on the stone,
Nothing demanded of this hour,
Except to be..."
                  rows={8}
                  className="w-full text-center font-serif text-base sm:text-lg leading-loose bg-transparent border-none text-stone-100 placeholder-stone-600 focus:outline-none focus:ring-0 italic"
                />
              </div>

              {/* Emotional Catalyst */}
              <div className="p-4 rounded-2xl bg-stone-900/60 border border-white/10 space-y-1">
                <label className="block text-[10px] font-mono uppercase text-rose-300 font-bold">
                  What sparked this sensation? (Catalyst / Atmosphere)
                </label>
                <input
                  type="text"
                  value={emotionalCatalyst}
                  onChange={e => setEmotionalCatalyst(e.target.value)}
                  placeholder="e.g. Walking past the old brick library at dusk under light rain"
                  className="w-full text-xs px-3 py-2 rounded-xl bg-transparent border-none text-stone-300 placeholder-stone-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* ARCHETYPE 4: BUSINESS VENTURE */}
          {archetype === 'business' && (
            <div className="space-y-6">
              {/* "What I Win" 3-Box Proposition */}
              <div className="space-y-2">
                <span className="text-xs font-mono uppercase text-emerald-300 font-bold block">
                  &quot;What I Win&quot; Strategic Value Proposition
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-white/[0.07] via-white/[0.02] to-emerald-500/[0.08] border border-emerald-500/30 space-y-1.5 shadow-inner">
                    <span className="text-[10px] font-mono font-bold text-emerald-300 uppercase block">
                      1. The Urgent Pain / Gap
                    </span>
                    <textarea
                      value={whatIWinProblem}
                      onChange={e => setWhatIWinProblem(e.target.value)}
                      placeholder="What friction exists in the status quo?"
                      rows={3}
                      className="w-full text-xs p-2 rounded-xl bg-stone-900/80 border border-white/10 text-white placeholder-stone-500 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-white/[0.07] via-white/[0.02] to-emerald-500/[0.08] border border-emerald-500/30 space-y-1.5 shadow-inner">
                    <span className="text-[10px] font-mono font-bold text-emerald-300 uppercase block">
                      2. Asymmetric Upside / Edge
                    </span>
                    <textarea
                      value={whatIWinUpside}
                      onChange={e => setWhatIWinUpside(e.target.value)}
                      placeholder="If this works, what is the outsized return?"
                      rows={3}
                      className="w-full text-xs p-2 rounded-xl bg-stone-900/80 border border-white/10 text-white placeholder-stone-500 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-white/[0.07] via-white/[0.02] to-emerald-500/[0.08] border border-emerald-500/30 space-y-1.5 shadow-inner">
                    <span className="text-[10px] font-mono font-bold text-emerald-300 uppercase block">
                      3. First 48-Hour Test
                    </span>
                    <textarea
                      value={whatIWinFirstTest}
                      onChange={e => setWhatIWinFirstTest(e.target.value)}
                      placeholder="Smallest zero-code proof of concept to validate"
                      rows={3}
                      className="w-full text-xs p-2 rounded-xl bg-stone-900/80 border border-white/10 text-white placeholder-stone-500 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>
              </div>

              {/* Interactive Matrix Table */}
              <div className="p-5 rounded-2xl border border-white/15 bg-gradient-to-br from-white/[0.07] via-white/[0.02] to-emerald-500/[0.06] shadow-inner space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase text-emerald-300 font-bold">
                    Competitive & Feature Matrix
                  </span>
                  <button
                    type="button"
                    onClick={handleAddMatrixRow}
                    className="text-xs font-bold text-emerald-300 hover:text-emerald-200 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Row</span>
                  </button>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-white/15 bg-stone-900/80">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 bg-stone-950/60 font-mono text-[10px] uppercase text-stone-400">
                        {matrixHeaders.map((h, i) => (
                          <th key={i} className="p-2.5 font-bold">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {matrixRows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          <td className="p-2.5 font-bold text-white">
                            <input
                              type="text"
                              value={row.rowLabel}
                              onChange={e => handleUpdateMatrixCell(rIdx, -1, e.target.value)}
                              className="bg-transparent border-none text-white font-bold focus:outline-none focus:ring-0 w-full"
                            />
                          </td>
                          {row.values.map((val, cIdx) => (
                            <td key={cIdx} className="p-2.5 text-stone-300">
                              <input
                                type="text"
                                value={val}
                                onChange={e => handleUpdateMatrixCell(rIdx, cIdx, e.target.value)}
                                className="bg-transparent border-none text-stone-300 focus:outline-none focus:ring-0 w-full"
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Visual Flow Diagram Nodes */}
              <div className="p-5 rounded-2xl border border-white/15 bg-gradient-to-br from-white/[0.07] via-white/[0.02] to-emerald-500/[0.06] shadow-inner space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase text-emerald-300 font-bold">
                    Execution Funnel & Flow Chain
                  </span>
                  <button
                    type="button"
                    onClick={handleAddFlowNode}
                    className="text-xs font-bold text-emerald-300 hover:text-emerald-200 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Step</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {flowNodes.map((node, nIdx) => (
                    <div
                      key={node.id}
                      className="relative p-3.5 rounded-2xl bg-stone-900/80 border border-white/10 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <input
                          type="text"
                          value={node.label}
                          onChange={e => handleUpdateFlowNode(node.id, 'label', e.target.value)}
                          className="text-xs font-bold bg-transparent border-none text-emerald-300 focus:outline-none w-full"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveFlowNode(node.id)}
                          className="text-stone-500 hover:text-rose-400 text-xs ml-1"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        value={node.description || ''}
                        onChange={e => handleUpdateFlowNode(node.id, 'description', e.target.value)}
                        placeholder="Step specifics..."
                        rows={2}
                        className="w-full text-xs p-2 rounded-xl bg-stone-950/60 border border-white/5 text-stone-300 placeholder-stone-600 focus:outline-none"
                      />
                      {nIdx < flowNodes.length - 1 && (
                        <div className="hidden sm:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 text-emerald-400">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* REAL INTERACTIVE MODULAR BLOCKS WITH UP/DOWN REORDERING */}
          {modularBlocks.length > 0 && (
            <div className="space-y-4 pt-4 border-t border-white/10">
              <span className="text-xs font-mono uppercase text-stone-300 font-bold block">
                Modular Custom Extensions ({modularBlocks.length})
              </span>
              {modularBlocks.map((block, idx) => (
                <div
                  key={block.id}
                  className="p-5 rounded-2xl border border-white/15 bg-gradient-to-br from-white/[0.07] via-white/[0.02] to-indigo-500/[0.06] shadow-inner space-y-3.5 relative"
                >
                  {/* Block Header with Title + Reorder Controls + Delete */}
                  <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-2.5">
                    <div className="flex items-center gap-2">
                      {block.type === 'checklist' && <CheckSquare className="w-4 h-4 text-emerald-300" />}
                      {block.type === 'links' && <Link2 className="w-4 h-4 text-sky-300" />}
                      {block.type === 'quote' && <Quote className="w-4 h-4 text-violet-300" />}
                      {block.type === 'table' && <TableIcon className="w-4 h-4 text-cyan-300" />}
                      {block.type === 'flow' && <GitBranch className="w-4 h-4 text-emerald-300" />}
                      <input
                        type="text"
                        value={block.title || ''}
                        onChange={e => {
                          const updated = modularBlocks.map(b =>
                            b.id === block.id ? { ...b, title: e.target.value } : b
                          );
                          setModularBlocks(updated);
                        }}
                        className="text-xs font-extrabold uppercase tracking-wider text-white bg-transparent border-none focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-1">
                      {/* Reordering Buttons */}
                      <button
                        type="button"
                        onClick={() => handleMoveBlock(idx, 'up')}
                        disabled={idx === 0}
                        className="p-1 text-stone-400 hover:text-white disabled:opacity-20 rounded"
                        title="Move Up"
                      >
                        <ChevronUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveBlock(idx, 'down')}
                        disabled={idx === modularBlocks.length - 1}
                        className="p-1 text-stone-400 hover:text-white disabled:opacity-20 rounded"
                        title="Move Down"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveModularBlock(block.id)}
                        className="p-1 text-stone-500 hover:text-rose-400 rounded ml-1"
                        title="Remove Block"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* 1. CHECKLIST BLOCK */}
                  {block.type === 'checklist' && (
                    <div className="space-y-3">
                      {/* Progress header */}
                      {block.items && block.items.length > 0 && (
                        <div className="flex items-center justify-between text-[11px] font-mono text-stone-400">
                          <span>
                            {block.items.filter(it => it.completed).length} of {block.items.length} steps completed
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 font-bold border border-emerald-400/30">
                            {Math.round((block.items.filter(it => it.completed).length / block.items.length) * 100)}%
                          </span>
                        </div>
                      )}

                      {/* Items List */}
                      <div className="space-y-2">
                        {(block.items || []).map(item => (
                          <div
                            key={item.id}
                            className={`flex items-center gap-2.5 p-2 rounded-xl transition-all border ${
                              item.completed
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-stone-400'
                                : 'bg-stone-900/70 border-white/10 text-white'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => handleToggleChecklistItem(block.id, item.id)}
                              className={`w-5 h-5 rounded-lg flex items-center justify-center border transition-all ${
                                item.completed
                                  ? 'bg-gradient-to-br from-emerald-400 to-teal-500 border-emerald-300 text-stone-950'
                                  : 'border-white/30 hover:border-emerald-400'
                              }`}
                            >
                              {item.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                            </button>
                            <input
                              type="text"
                              value={item.text}
                              onChange={e => handleUpdateChecklistItemText(block.id, item.id, e.target.value)}
                              className={`flex-1 text-xs bg-transparent border-none focus:outline-none ${
                                item.completed ? 'line-through text-stone-400' : 'text-white'
                              }`}
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveChecklistItem(block.id, item.id)}
                              className="text-stone-500 hover:text-rose-400 p-1"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Add item input row */}
                      <div className="flex gap-2 pt-1">
                        <input
                          type="text"
                          value={newChecklistInputs[block.id] || ''}
                          onChange={e =>
                            setNewChecklistInputs({ ...newChecklistInputs, [block.id]: e.target.value })
                          }
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddChecklistItem(block.id);
                            }
                          }}
                          placeholder="Add a checklist step... (Press Enter)"
                          className="flex-1 text-xs px-3 py-2 rounded-xl bg-stone-900/80 border border-white/10 text-white focus:outline-none focus:border-emerald-400"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddChecklistItem(block.id)}
                          className="px-3.5 py-2 text-xs font-bold text-emerald-200 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 rounded-xl"
                        >
                          + Add
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 2. LINKS BLOCK */}
                  {block.type === 'links' && (
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newBlockLinkTitle[block.id] || ''}
                          onChange={e =>
                            setNewBlockLinkTitle({ ...newBlockLinkTitle, [block.id]: e.target.value })
                          }
                          placeholder="Link label..."
                          className="w-1/3 text-xs px-3 py-2 rounded-xl bg-stone-900/80 border border-white/10 text-white focus:outline-none focus:border-sky-400"
                        />
                        <input
                          type="url"
                          value={newBlockLinkUrl[block.id] || ''}
                          onChange={e =>
                            setNewBlockLinkUrl({ ...newBlockLinkUrl, [block.id]: e.target.value })
                          }
                          placeholder="https://..."
                          className="flex-1 text-xs px-3 py-2 rounded-xl bg-stone-900/80 border border-white/10 text-white focus:outline-none focus:border-sky-400"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddBlockLink(block.id)}
                          className="px-3.5 py-2 text-xs font-bold text-sky-200 bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 rounded-xl"
                        >
                          + Add Link
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        {(block.links || []).map(l => (
                          <div
                            key={l.id}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-sky-500/15 to-indigo-500/15 border border-sky-400/30 text-xs text-sky-200 shadow-sm"
                          >
                            <ExternalLink className="w-3 h-3 text-sky-400" />
                            <a href={l.url} target="_blank" rel="noreferrer" className="hover:underline font-medium">
                              {l.title}
                            </a>
                            <button
                              type="button"
                              onClick={() => handleRemoveBlockLink(block.id, l.id)}
                              className="text-stone-500 hover:text-rose-400 ml-1"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 3. QUOTE BLOCK */}
                  {block.type === 'quote' && (
                    <div className="relative p-4 rounded-xl bg-stone-900/90 border-l-4 border-gradient-to-b from-violet-400 to-cyan-400 border-t border-r border-b border-white/10 space-y-2">
                      <textarea
                        value={block.content || ''}
                        onChange={e => {
                          const updated = modularBlocks.map(b =>
                            b.id === block.id ? { ...b, content: e.target.value } : b
                          );
                          setModularBlocks(updated);
                        }}
                        placeholder="&quot;Write the core quote or principle here...&quot;"
                        rows={2}
                        className="w-full text-sm italic font-serif bg-transparent border-none text-stone-100 placeholder-stone-500 focus:outline-none leading-relaxed"
                      />
                      <input
                        type="text"
                        value={block.quoteSource || ''}
                        onChange={e => {
                          const updated = modularBlocks.map(b =>
                            b.id === block.id ? { ...b, quoteSource: e.target.value } : b
                          );
                          setModularBlocks(updated);
                        }}
                        placeholder="— Source / Author / Reference"
                        className="w-full text-xs font-mono text-cyan-300 bg-transparent border-none focus:outline-none placeholder-stone-600"
                      />
                    </div>
                  )}

                  {/* 4. TEXT BLOCK */}
                  {block.type === 'text' && (
                    <textarea
                      value={block.content || ''}
                      onChange={e => {
                        const updated = modularBlocks.map(b =>
                          b.id === block.id ? { ...b, content: e.target.value } : b
                        );
                        setModularBlocks(updated);
                      }}
                      placeholder="Notes, observations, or long-form thesis..."
                      rows={3}
                      className="w-full text-xs p-3 rounded-xl bg-stone-900/80 border border-white/10 text-stone-200 placeholder-stone-600 focus:outline-none focus:border-cyan-400 leading-relaxed"
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* + Add Modular Block Bar with 2-Color Aurora Glass Pills */}
          <div className="p-3.5 rounded-2xl bg-stone-900/40 border border-dashed border-white/15 flex flex-wrap items-center justify-between gap-2.5">
            <span className="text-xs font-mono text-stone-300 flex items-center gap-1.5 font-bold">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>+ Add Modular Block:</span>
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleAddModularBlock('checklist')}
                className="px-3 py-1.5 text-xs font-bold rounded-xl bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-200 border border-emerald-400/40 hover:from-emerald-500/30 hover:to-teal-500/30 transition-all flex items-center gap-1.5"
              >
                <CheckSquare className="w-3.5 h-3.5" />
                <span>+ Checklist</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddModularBlock('links')}
                className="px-3 py-1.5 text-xs font-bold rounded-xl bg-gradient-to-r from-sky-500/20 to-indigo-500/20 text-sky-200 border border-sky-400/40 hover:from-sky-500/30 hover:to-indigo-500/30 transition-all flex items-center gap-1.5"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>+ Link List</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddModularBlock('quote')}
                className="px-3 py-1.5 text-xs font-bold rounded-xl bg-gradient-to-r from-violet-500/20 to-purple-500/20 text-violet-200 border border-violet-400/40 hover:from-violet-500/30 hover:to-purple-500/30 transition-all flex items-center gap-1.5"
              >
                <Quote className="w-3.5 h-3.5" />
                <span>+ Quote Box</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddModularBlock('text')}
                className="px-3 py-1.5 text-xs font-bold rounded-xl bg-stone-800 text-stone-300 hover:text-white border border-white/10"
              >
                + Free Text
              </button>
            </div>
          </div>

          {/* General Metadata: Tags & Next Immediate Action (No harsh yellow) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
            <div>
              <label className="block text-[10px] font-mono uppercase text-stone-400 mb-1 font-bold">
                Tags (Comma-separated)
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={e => setTagsInput(e.target.value)}
                placeholder="Productivity, Systems, Philosophy"
                className="w-full text-xs px-3 py-2 rounded-xl bg-stone-900/60 border border-white/10 text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-cyan-300 mb-1 font-bold">
                Next Immediate Action (Promotable)
              </label>
              <input
                type="text"
                value={nextAction}
                onChange={e => setNextAction(e.target.value)}
                placeholder="e.g. Draft opening paragraph or record voice test"
                className="w-full text-xs px-3 py-2 rounded-xl bg-stone-900/60 border border-white/10 text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>
        </div>

        {/* Action Footer: 1-Click Promote + Save / Delete with Aurora Gradients */}
        <div className="px-6 py-4 border-t border-white/10 bg-stone-950/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
          {/* Quick Execution Promoting Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePromoteToTask}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border border-emerald-400/40 text-emerald-200 hover:from-emerald-500/30 hover:to-teal-500/30 text-xs font-bold transition-all shadow-sm"
              title="Promote this idea directly to your Tasks board"
            >
              <CheckSquare className="w-3.5 h-3.5" />
              <span>⚡ Convert to Task</span>
            </button>

            <button
              type="button"
              onClick={handleScheduleTimeline}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500/20 to-indigo-500/20 border border-sky-400/40 text-sky-200 hover:from-sky-500/30 hover:to-indigo-500/30 text-xs font-bold transition-all shadow-sm"
              title="Schedule this idea directly onto your Week Timeline"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>📅 Schedule on Timeline</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {idea && onDelete && (
              <button
                type="button"
                onClick={async () => {
                  if (window.confirm('Delete this idea spark?')) {
                    await onDelete(idea.id);
                    onClose();
                  }
                }}
                className="p-2 text-stone-500 hover:text-rose-400 transition-colors"
                title="Delete Idea"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs text-stone-400 hover:text-white rounded-xl transition-colors"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 hover:from-indigo-600 hover:to-cyan-500 rounded-xl shadow-[0_4px_20px_rgba(99,102,241,0.35)] transition-all disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save Idea'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
