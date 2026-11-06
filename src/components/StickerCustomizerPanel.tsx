import React, { useState, useMemo } from 'react';
import { BackingShape } from '../types';
import {
  PALETTE_COLORS,
  STICKER_ICONS,
  StickerIconKey,
  getStickerColor,
} from '../utils/stickerEngine';
import { ChunkySticker } from './ChunkySticker';
import { Sparkles, X, Check } from 'lucide-react';

export interface StickerCustomizerPanelProps {
  shape?: BackingShape;
  colorId?: string;
  icon?: string;
  // Keep optional accentColor in interface for backward compatibility so calling components don't crash before being updated
  accentColor?: string;
  onChange: (updates: {
    shape?: BackingShape;
    colorId?: string;
    icon?: string;
    accentColor?: string;
  }) => void;
  title?: string;
  mode?: 'embedded' | 'compact' | 'popover';
  onClose?: () => void;
  className?: string;
}

const AVAILABLE_SHAPES: { id: BackingShape; label: string }[] = [
  { id: 'blob-round', label: 'Round' },
  { id: 'blob-tall', label: 'Tall' },
  { id: 'blob-scalloped', label: 'Scalloped' },
  { id: 'blob-wave', label: 'Wave' },
  { id: 'squircle', label: 'Squircle' },
  { id: 'pill', label: 'Pill' },
  { id: 'blob-organic', label: 'Organic' },
  { id: 'starburst', label: 'Starburst' },
];

const GLYPH_CATEGORIES = [
  { id: 'All', label: 'All' },
  { id: 'Food & Drink', label: 'Food & Drink' },
  { id: 'Finance & Strategy', label: 'Finance & Strategy' },
  { id: 'Tasks & Notes', label: 'Tasks & Notes' },
  { id: 'Tech & Media', label: 'Tech & Media' },
  { id: 'Momentum', label: 'Momentum' },
  { id: 'Fitness & Health', label: 'Health' },
  { id: 'Education', label: 'Learning' },
  { id: 'Daily Life', label: 'Daily' },
];

// Handcrafted 35 everyday object glyphs
const PRIMARY_GLYPHS = [
  'burger',
  'coffee-cup',
  'boba-drink',
  'pizza-slice',
  'bar-chart',
  'banknote',
  'piggy-bank',
  'credit-card',
  'diamond',
  'bullet-list',
  'pad-pencil',
  'monitor',
  'smartphone',
  'headphones',
  'camera',
  'clapperboard',
  'rocket',
  'lightning',
  'trophy',
  'target',
  'hourglass',
  'dumbbell',
  'heart-puffy',
  'sprout-plant',
  'book-open',
  'graduation-cap',
  'feather',
  'moon-star',
  'sun-smile',
  'bell-ding',
  'shield-badge',
  'car',
  'flame',
  'sparkle',
  'check',
];

export const StickerCustomizerPanel: React.FC<StickerCustomizerPanelProps> = React.memo(({
  shape = 'blob-round',
  colorId = 'mint',
  icon = 'sparkle',
  onChange,
  title = 'Customize Chunky Die-Cut Badge',
  mode = 'embedded',
  onClose,
  className = '',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // The 10 Vinyl Pastel shades
  const pastelSwatches = useMemo(() => {
    return PALETTE_COLORS.slice(0, 10);
  }, []);

  // Filtered glyphs for the 35 everyday objects
  const filteredGlyphs = useMemo(() => {
    if (selectedCategory === 'All') return PRIMARY_GLYPHS;
    return PRIMARY_GLYPHS.filter(k => STICKER_ICONS[k]?.categoryGroup === selectedCategory);
  }, [selectedCategory]);

  const activeColorDef = getStickerColor(colorId);
  const activeIconDef = STICKER_ICONS[icon as StickerIconKey] || STICKER_ICONS['sparkle'];
  const activeShapeDef = AVAILABLE_SHAPES.find(s => s.id === shape) || AVAILABLE_SHAPES[0];

  const content = (
    <div className={`space-y-4 select-none ${className}`}>
      {/* Header Live Preview Banner */}
      <div className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md">
        <div className="flex items-center gap-3.5 min-w-0">
          <ChunkySticker
            shape={shape}
            colorId={colorId}
            icon={icon}
            size={48}
            tilt={-3}
            glow
          />
          <div className="min-w-0">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-300 block truncate">
              {title}
            </span>
            <div className="flex items-center gap-2 mt-0.5 text-xs text-stone-300">
              <span className="font-bold text-white truncate">{activeIconDef?.label || icon}</span>
              <span className="text-stone-500">•</span>
              <span className="text-stone-400 truncate">{activeColorDef.name}</span>
              <span className="text-stone-500">•</span>
              <span className="font-mono text-[11px] text-amber-300 truncate">{activeShapeDef.label}</span>
            </div>
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-stone-400 hover:text-white hover:bg-white/10 transition-colors"
            title="Close Customizer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Section 1: VINYL PASTELS (10 SHADES) */}
      <div>
        <label className="text-[10px] font-mono uppercase tracking-wider text-stone-300 font-bold mb-2 flex items-center justify-between">
          <span>1. VINYL PASTELS (10 SHADES)</span>
          <span className="text-[10px] text-cyan-300 font-normal">{activeColorDef.name}</span>
        </label>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
          {pastelSwatches.map(c => {
            const isSelected = colorId === c.id;
            return (
              <button
                type="button"
                key={c.id}
                onClick={() => onChange({ colorId: c.id, shape, icon })}
                title={c.name}
                className={`h-9 rounded-xl transition-all flex items-center justify-center relative cursor-pointer ${
                  isSelected
                    ? 'ring-2 ring-white ring-offset-2 ring-offset-stone-900 scale-105 shadow-md z-10'
                    : 'hover:scale-105 opacity-85 hover:opacity-100 border border-black/20'
                }`}
                style={{ backgroundColor: c.hex }}
              >
                {isSelected && (
                  <Check className="w-4 h-4 text-stone-900 stroke-[3.5] drop-shadow-xs" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Section 2: BACKING DIE-CUT CONTOUR (8 SHAPES) */}
      <div>
        <label className="text-[10px] font-mono uppercase tracking-wider text-stone-300 font-bold mb-2 block">
          2. BACKING DIE-CUT CONTOUR (8 SHAPES)
        </label>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {AVAILABLE_SHAPES.map(s => {
            const isSelected = shape === s.id;
            return (
              <button
                type="button"
                key={s.id}
                onClick={() => onChange({ shape: s.id, colorId, icon })}
                className={`p-2 rounded-2xl border transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-br from-indigo-500/25 to-cyan-500/25 border-cyan-400 text-cyan-200 font-bold shadow-md ring-1 ring-cyan-400 scale-105'
                    : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/10 text-stone-400 hover:text-white'
                }`}
              >
                <ChunkySticker
                  shape={s.id}
                  colorId={colorId}
                  icon={icon}
                  size={28}
                  tilt={0}
                />
                <span className="truncate w-full text-center text-[10px] font-mono font-medium mt-0.5">
                  {s.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section 3: CHUNKY INK GLYPH (35 EVERYDAY OBJECTS) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <label className="text-[10px] font-mono uppercase tracking-wider text-stone-300 font-bold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
            <span>3. CHUNKY INK GLYPH (35 EVERYDAY OBJECTS)</span>
          </label>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1 overflow-x-auto max-w-full pb-0.5">
            {GLYPH_CATEGORIES.map(grp => (
              <button
                type="button"
                key={grp.id}
                onClick={() => setSelectedCategory(grp.id)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === grp.id
                    ? 'bg-gradient-to-r from-cyan-400 to-indigo-500 text-stone-950 shadow-xs'
                    : 'bg-white/5 text-stone-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {grp.label}
              </button>
            ))}
          </div>
        </div>

        {/* Clean Grid rendering the REAL colorful <ChunkySticker /> badges */}
        <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-9 gap-2 max-h-56 overflow-y-auto p-2.5 rounded-2xl bg-black/40 border border-white/10">
          {filteredGlyphs.map(glyphKey => {
            const isSelected =
              icon === glyphKey ||
              (glyphKey === 'lightning' && icon === 'bolt') ||
              (glyphKey === 'heart-puffy' && icon === 'heart') ||
              (glyphKey === 'coffee-cup' && icon === 'coffee') ||
              (glyphKey === 'book-open' && icon === 'book') ||
              (glyphKey === 'sun-smile' && icon === 'smile');
            const def = STICKER_ICONS[glyphKey];

            return (
              <button
                type="button"
                key={glyphKey}
                onClick={() => onChange({ icon: glyphKey, shape, colorId })}
                className={`p-2 rounded-2xl border transition-all flex items-center justify-center cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-500/30 border-cyan-400 shadow-md ring-2 ring-cyan-400 scale-105 z-10'
                    : 'bg-white/[0.04] border-white/10 hover:border-white/25 hover:bg-white/[0.08]'
                }`}
                title={def?.label || glyphKey}
              >
                <ChunkySticker
                  shape={shape}
                  colorId={colorId}
                  icon={glyphKey}
                  size={34}
                  tilt={0}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  if (mode === 'popover') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
        {/* Backdrop */}
        <div
          onClick={onClose}
          className="fixed inset-0 bg-stone-950/80 backdrop-blur-sm transition-opacity"
        />
        <div className="relative z-10 w-full max-w-xl p-5 sm:p-6 rounded-3xl bg-[#1d1a18] border border-white/20 shadow-2xl overflow-y-auto max-h-[90vh]">
          {content}
        </div>
      </div>
    );
  }

  return content;
});

StickerCustomizerPanel.displayName = 'StickerCustomizerPanel';

export default StickerCustomizerPanel;
