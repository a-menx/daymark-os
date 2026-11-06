import React from 'react';
import { BackingShape } from '../types';
import {
  BACKING_SHAPE_PATHS,
  getStickerColor,
  STICKER_ICONS,
  StickerIconKey,
} from '../utils/stickerEngine';

export interface ChunkyStickerProps {
  shape?: BackingShape;
  colorId?: string;
  icon?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number;
  tilt?: number; // e.g. -6, 0, 4, etc.
  className?: string;
  glow?: boolean;
  pulse?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  title?: string;
}

const SIZE_MAP: Record<string, number> = {
  xs: 20,
  sm: 26,
  md: 34,
  lg: 46,
  xl: 58,
};

// Static glossy arc path for zero-allocation specular highlight
const GLOSS_ARC_PATH = 'M 20 16 C 30 11 44 12 52 17 C 46 22 34 20 22 22 C 20 22 19 18 20 16 Z';

/**
 * Handcrafted Chunky Die-Cut Sticker Component.
 * Features:
 *  - Expanded viewBox ("-6 -6 84 84") with overflow-visible so the 6.5px white die-cut rim
 *    and 3.5px drop shadow are NEVER clipped on any contour.
 *  - Layer 0: Zero-cost vector drop shadow
 *  - Layer 1: 6.5-7px crisp white vinyl die-cut border
 *  - Layer 2: Candy pastel vinyl base fill
 *  - Layer 3: Glossy reflection arc highlight
 *  - Layer 4: Original handcrafted multi-color artwork with 4.5px dark charcoal (#18181B) outlines
 */
export const ChunkySticker: React.FC<ChunkyStickerProps> = React.memo(({
  shape = 'blob-round',
  colorId = 'mint',
  icon = 'sparkle',
  size = 'md',
  tilt = 0,
  className = '',
  glow = false,
  pulse = false,
  onClick,
  title,
}) => {
  const pixelSize = typeof size === 'number' ? size : (SIZE_MAP[size] || 34);
  const pathD = BACKING_SHAPE_PATHS[shape] || BACKING_SHAPE_PATHS['blob-round'];
  const color = getStickerColor(colorId);
  const iconDef = STICKER_ICONS[icon as StickerIconKey] || STICKER_ICONS['sparkle'];

  return (
    <div
      title={title || iconDef.label}
      onClick={onClick}
      style={{
        width: pixelSize,
        height: pixelSize,
        transform: tilt ? `rotate(${tilt}deg)` : undefined,
        transformOrigin: 'center center',
      }}
      className={`inline-flex items-center justify-center select-none shrink-0 transition-transform duration-150 hover:scale-110 active:scale-95 will-change-transform ${
        pulse ? 'animate-bounce' : ''
      } ${className}`}
    >
      <svg
        viewBox="-6 -6 84 84"
        width={pixelSize}
        height={pixelSize}
        className="overflow-visible"
      >
        {/* 0. LAYER ZERO: Zero-Cost Vector Shadow (0% GPU Filter Overhead) */}
        <path
          d={pathD}
          transform="translate(0, 3.5)"
          fill="rgba(0,0,0,0.28)"
          stroke="rgba(0,0,0,0.28)"
          strokeWidth="7"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Optional Ambient Glow for active / featured stickers */}
        {glow && (
          <path
            d={pathD}
            fill="none"
            stroke={color.glowHex}
            strokeWidth="11"
            opacity="0.5"
            strokeLinejoin="round"
          />
        )}

        {/* 1. LAYER ONE: Die-cut Outer White Vinyl Rim (6.5-7px) */}
        <path
          d={pathD}
          fill="#FFFFFF"
          stroke="#FFFFFF"
          strokeWidth="7"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* 2. LAYER TWO: Candy Pastel Color Fill */}
        <path
          d={pathD}
          fill={color.hex}
          stroke={color.hex}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* 3. LAYER THREE: Glossy Reflection Arc Highlight */}
        <path
          d={GLOSS_ARC_PATH}
          fill="#FFFFFF"
          fillOpacity="0.45"
          className="pointer-events-none"
        />
        <circle cx="24" cy="20" r="2.5" fill="#FFFFFF" fillOpacity="0.75" />

        {/* 4. LAYER FOUR: Handcrafted Multi-Color Ink Graphic with Dark Charcoal (#18181B) Outlines */}
        <g className="pointer-events-none">
          {iconDef.paths.map((p, idx) => (
            <path
              key={idx}
              d={p.d}
              fill={p.fill || 'none'}
              stroke={p.stroke || undefined}
              strokeWidth={p.strokeWidth || undefined}
              strokeLinecap={p.strokeLinecap || 'round'}
              strokeLinejoin={p.strokeLinejoin || 'round'}
            />
          ))}
        </g>
      </svg>
    </div>
  );
});

ChunkySticker.displayName = 'ChunkySticker';

export default ChunkySticker;
