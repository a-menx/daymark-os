/**
 * Chunky Die-Cut Sticker Engine
 * Multi-layer die-cut SVG system with 6.5px white vinyl rim,
 * candy pastel fill, glossy reflection highlight, and 4.5px chunky #18181b ink strokes.
 * Features 32+ handcrafted everyday object glyphs.
 */

import { ActivityCategory, BackingShape } from '../types';

export interface StickerPaletteColor {
  id: string;
  name: string;
  hex: string;
  glowHex: string;
}

export const PALETTE_COLORS: StickerPaletteColor[] = [
  { id: 'mint', name: 'Mint Pop', hex: '#86EFAC', glowHex: 'rgba(134,239,172,0.6)' },
  { id: 'butter', name: 'Butter Gold', hex: '#FDE047', glowHex: 'rgba(253,224,71,0.6)' },
  { id: 'lavender', name: 'Lilac Cloud', hex: '#D8B4FE', glowHex: 'rgba(216,180,254,0.6)' },
  { id: 'peach', name: 'Peach Fizz', hex: '#FDBA74', glowHex: 'rgba(253,186,116,0.6)' },
  { id: 'sky', name: 'Sky Splash', hex: '#7DD3FC', glowHex: 'rgba(125,211,252,0.6)' },
  { id: 'bubblegum', name: 'Bubblegum Rose', hex: '#F472B6', glowHex: 'rgba(244,114,182,0.6)' },
  { id: 'lime', name: 'Neon Lime', hex: '#BEF264', glowHex: 'rgba(190,242,100,0.6)' },
  { id: 'coral', name: 'Coral Punch', hex: '#FDA4AF', glowHex: 'rgba(253,164,175,0.6)' },
  { id: 'cyan', name: 'Cyan Breeze', hex: '#67E8F9', glowHex: 'rgba(103,232,249,0.6)' },
  { id: 'rose', name: 'Rose Petal', hex: '#F9A8D4', glowHex: 'rgba(249,168,212,0.6)' },
  // Backward-compatible aliases
  { id: 'amber', name: 'Butter Gold', hex: '#FDE047', glowHex: 'rgba(253,224,71,0.6)' },
  { id: 'taro', name: 'Taro Mist', hex: '#C4B5FD', glowHex: 'rgba(196,181,253,0.6)' },
  { id: 'vanilla', name: 'Vanilla Cream', hex: '#FEF08A', glowHex: 'rgba(254,240,138,0.6)' },
];

export interface InnerAccentColor {
  id: string; // 'matching' or hex color
  name: string;
  hex: string;
  dotClass?: string;
}

export const INNER_ACCENT_COLORS: InnerAccentColor[] = [
  { id: 'matching', name: 'Matching Tint', hex: 'transparent' },
  { id: '#18181B', name: 'Classic Charcoal', hex: '#18181B' },
  { id: '#FFFFFF', name: 'Crisp White', hex: '#FFFFFF' },
  { id: '#FB7185', name: 'Coral Punch', hex: '#FB7185' },
  { id: '#38BDF8', name: 'Sky Splash', hex: '#38BDF8' },
  { id: '#34D399', name: 'Mint Pop', hex: '#34D399' },
  { id: '#A78BFA', name: 'Violet Aura', hex: '#A78BFA' },
  { id: '#FBBF24', name: 'Amber Glow', hex: '#FBBF24' },
  { id: '#F472B6', name: 'Rose Berry', hex: '#F472B6' },
];

export const BACKING_SHAPE_PATHS: Record<BackingShape, string> = {
  'blob-round': 'M 36 6 C 52 7 66 18 67 34 C 68 50 56 65 38 66 C 20 67 7 54 6 38 C 5 20 18 5 36 6 Z',
  'blob-tall': 'M 32 8 C 44 8 52 14 55 24 C 57 32 55 42 53 54 C 52 62 42 66 32 66 C 18 66 10 58 10 46 C 10 36 14 26 22 14 C 26 10 29 8 32 8 Z',
  'blob-scalloped': 'M 18 12 C 26 12 28 16 38 14 C 50 12 62 18 64 30 C 66 42 58 54 46 58 C 34 62 24 58 16 58 C 8 58 4 50 5 40 C 6 32 10 28 6 22 C 4 16 10 12 18 12 Z',
  'blob-wave': 'M 20 10 C 34 6 52 14 62 20 C 66 32 64 48 56 58 C 44 68 28 62 14 62 C 6 62 3 50 4 36 C 5 22 8 14 20 10 Z',
  'squircle': 'M 20 6 C 44 6 60 6 63 20 C 66 34 66 46 62 55 C 57 64 45 66 32 66 C 16 66 8 62 5 50 C 2 36 4 20 8 13 C 12 6 20 6 20 6 Z',
  'pill': 'M 24 8 L 48 8 C 58 8 66 16 66 26 L 66 46 C 66 56 58 64 48 64 L 24 64 C 14 64 6 56 6 46 L 6 26 C 6 16 14 8 24 8 Z',
  'blob-organic': 'M 28 8 C 44 4 62 12 65 26 C 68 40 58 48 54 60 C 50 70 34 68 22 64 C 10 60 4 50 6 36 C 8 22 14 12 28 8 Z',
  'starburst': 'M 36 6 L 43 18 L 57 14 L 55 28 L 68 36 L 55 44 L 57 58 L 43 54 L 36 66 L 29 54 L 15 58 L 17 44 L 4 36 L 17 28 L 15 14 L 29 18 Z',
};

export type StickerIconKey =
  | 'burger'
  | 'coffee-cup'
  | 'boba-drink'
  | 'pizza-slice'
  | 'bar-chart'
  | 'banknote'
  | 'piggy-bank'
  | 'credit-card'
  | 'diamond'
  | 'bullet-list'
  | 'pad-pencil'
  | 'monitor'
  | 'smartphone'
  | 'headphones'
  | 'camera'
  | 'rocket'
  | 'lightning'
  | 'dumbbell'
  | 'book-open'
  | 'graduation-cap'
  | 'clapperboard'
  | 'feather'
  | 'moon-star'
  | 'target'
  | 'hourglass'
  | 'trophy'
  | 'car'
  | 'heart-puffy'
  | 'sprout-plant'
  | 'sun-smile'
  | 'bell-ding'
  | 'shield-badge'
  // Compatibility Aliases
  | 'bolt'
  | 'sparkle'
  | 'heart'
  | 'flame'
  | 'book'
  | 'briefcase'
  | 'coffee'
  | 'check'
  | 'sun'
  | 'moon'
  | 'code'
  | 'star'
  | 'flag'
  | 'smile';

export interface StickerIconDefinition {
  id: string;
  label: string;
  categoryGroup: string;
  paths: {
    d: string;
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    strokeLinecap?: 'round' | 'square' | 'butt';
    strokeLinejoin?: 'round' | 'bevel' | 'miter';
  }[];
}

const INK = '#18181B';

export const STICKER_ICONS: Record<string, StickerIconDefinition> = {
  // 1. Food & Drink
  'burger': {
    id: 'burger',
    label: 'Cheeseburger',
    categoryGroup: 'Food & Drink',
    paths: [
      { d: 'M 18 30 C 18 19 26 15 36 15 C 46 15 54 19 54 30 Z', fill: '#FDE047', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 16 34 L 56 34', stroke: INK, strokeWidth: 4.5, strokeLinecap: 'round' },
      { d: 'M 19 40 C 22 43 25 39 28 42 C 31 45 35 41 38 43 C 41 45 44 41 48 43 L 53 40', stroke: '#86EFAC', strokeWidth: 4, strokeLinecap: 'round' },
      { d: 'M 18 45 L 54 45 C 54 52 46 56 36 56 C 26 56 18 52 18 45 Z', fill: '#FDA4AF', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
    ],
  },
  'coffee-cup': {
    id: 'coffee-cup',
    label: 'Coffee Mug',
    categoryGroup: 'Food & Drink',
    paths: [
      { d: 'M 20 25 L 48 25 C 48 40 44 51 34 51 C 24 51 20 40 20 25 Z', fill: '#FEF08A', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 48 28 C 55 28 55 42 46 42', fill: 'none', stroke: INK, strokeWidth: 4.5, strokeLinecap: 'round' },
      { d: 'M 27 18 C 27 15 30 14 30 11 M 37 18 C 37 15 40 14 40 11', fill: 'none', stroke: INK, strokeWidth: 3.5, strokeLinecap: 'round' },
    ],
  },
  'boba-drink': {
    id: 'boba-drink',
    label: 'Boba Milk Tea',
    categoryGroup: 'Food & Drink',
    paths: [
      { d: 'M 23 26 L 27 54 C 27 57 45 57 45 54 L 49 26 Z', fill: '#FDBA74', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 20 26 C 20 21 52 21 52 26 Z', fill: '#FFFFFF', stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' },
      { d: 'M 39 12 L 34 32', stroke: INK, strokeWidth: 4.5, strokeLinecap: 'round' },
      { d: 'M 30 48 A 2 2 0 1 0 30 50 A 2 2 0 1 0 30 48 Z M 36 49 A 2 2 0 1 0 36 51 A 2 2 0 1 0 36 49 Z M 42 48 A 2 2 0 1 0 42 50 A 2 2 0 1 0 42 48 Z', fill: INK },
    ],
  },
  'pizza-slice': {
    id: 'pizza-slice',
    label: 'Pizza Slice',
    categoryGroup: 'Food & Drink',
    paths: [
      { d: 'M 36 55 L 18 22 C 28 17 44 17 54 22 Z', fill: '#FDE047', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 17 21 C 28 15 44 15 55 21', fill: 'none', stroke: '#F97316', strokeWidth: 5, strokeLinecap: 'round' },
      { d: 'M 33 27 A 3 3 0 1 0 33 30 A 3 3 0 1 0 33 27 Z M 41 36 A 3 3 0 1 0 41 39 A 3 3 0 1 0 41 36 Z M 29 39 A 2.5 2.5 0 1 0 29 41.5 A 2.5 2.5 0 1 0 29 39 Z', fill: '#EF4444' },
    ],
  },

  // 2. Finance & Strategy
  'bar-chart': {
    id: 'bar-chart',
    label: 'Analytics Chart',
    categoryGroup: 'Finance & Strategy',
    paths: [
      { d: 'M 17 53 L 55 53', stroke: INK, strokeWidth: 4.5, strokeLinecap: 'round' },
      { d: 'M 22 51 L 22 39', stroke: INK, strokeWidth: 5, strokeLinecap: 'round' },
      { d: 'M 31 51 L 31 29', stroke: INK, strokeWidth: 5, strokeLinecap: 'round' },
      { d: 'M 40 51 L 40 21', stroke: INK, strokeWidth: 5, strokeLinecap: 'round' },
      { d: 'M 49 51 L 49 33', stroke: INK, strokeWidth: 5, strokeLinecap: 'round' },
      { d: 'M 22 34 L 31 24 L 40 16 L 49 26', fill: 'none', stroke: '#86EFAC', strokeWidth: 3.5, strokeLinecap: 'round' },
    ],
  },
  'banknote': {
    id: 'banknote',
    label: 'Cash Banknote',
    categoryGroup: 'Finance & Strategy',
    paths: [
      { d: 'M 16 24 L 56 24 C 58 24 59 25 59 27 L 59 47 C 59 49 58 50 56 50 L 16 50 C 14 50 13 49 13 47 L 13 27 C 13 25 14 24 16 24 Z', fill: '#86EFAC', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 36 32 A 5 5 0 1 0 36 42 A 5 5 0 1 0 36 32 Z', fill: '#FFFFFF', stroke: INK, strokeWidth: 3.5 },
      { d: 'M 19 32 L 19 42 M 53 32 L 53 42', stroke: INK, strokeWidth: 3.5, strokeLinecap: 'round' },
    ],
  },
  'piggy-bank': {
    id: 'piggy-bank',
    label: 'Piggy Bank',
    categoryGroup: 'Finance & Strategy',
    paths: [
      { d: 'M 48 25 C 55 25 56 36 54 44 L 54 49 L 48 49 L 48 46 L 30 46 L 30 49 L 24 49 L 24 44 C 18 42 16 34 20 28 C 22 25 29 24 35 24 Z', fill: '#FDA4AF', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 32 18 L 38 18', stroke: INK, strokeWidth: 4, strokeLinecap: 'round' },
      { d: 'M 23 31 A 1.5 1.5 0 1 0 23 34 A 1.5 1.5 0 1 0 23 31 Z', fill: INK },
      { d: 'M 54 36 C 58 36 58 39 55 41', fill: 'none', stroke: INK, strokeWidth: 3.5, strokeLinecap: 'round' },
    ],
  },
  'credit-card': {
    id: 'credit-card',
    label: 'Credit Card',
    categoryGroup: 'Finance & Strategy',
    paths: [
      { d: 'M 16 23 L 56 23 C 58 23 60 25 60 27 L 60 47 C 60 49 58 51 56 51 L 16 51 C 14 51 12 49 12 47 L 12 27 C 12 25 14 23 16 23 Z', fill: '#7DD3FC', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 12 30 L 60 30', stroke: INK, strokeWidth: 4.5 },
      { d: 'M 20 42 L 30 42', stroke: INK, strokeWidth: 4, strokeLinecap: 'round' },
      { d: 'M 48 41 A 3 3 0 1 0 48 43 A 3 3 0 1 0 48 41 Z', fill: '#FDE047' },
    ],
  },
  'diamond': {
    id: 'diamond',
    label: 'Gem Diamond',
    categoryGroup: 'Finance & Strategy',
    paths: [
      { d: 'M 24 20 L 48 20 L 58 32 L 36 54 L 14 32 Z', fill: '#C4B5FD', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 14 32 L 58 32 M 24 20 L 36 54 M 48 20 L 36 54', fill: 'none', stroke: INK, strokeWidth: 3.5, strokeLinejoin: 'round' },
      { d: 'M 28 20 L 36 32 L 44 20', fill: 'none', stroke: '#FFFFFF', strokeWidth: 3 },
    ],
  },

  // 3. Tasks & Notes
  'bullet-list': {
    id: 'bullet-list',
    label: 'Bullet Checklist',
    categoryGroup: 'Tasks & Notes',
    paths: [
      { d: 'M 20 18 L 52 18 C 54 18 56 20 56 22 L 56 52 C 56 54 54 56 52 56 L 20 56 C 18 56 16 54 16 52 L 16 22 C 16 20 18 18 20 18 Z', fill: '#FFFFFF', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 22 27 L 26 27 M 22 37 L 26 37 M 22 47 L 26 47', stroke: '#10B981', strokeWidth: 4.5, strokeLinecap: 'round' },
      { d: 'M 32 27 L 49 27 M 32 37 L 49 37 M 32 47 L 43 47', stroke: INK, strokeWidth: 4, strokeLinecap: 'round' },
    ],
  },
  'pad-pencil': {
    id: 'pad-pencil',
    label: 'Notepad & Pencil',
    categoryGroup: 'Tasks & Notes',
    paths: [
      { d: 'M 18 22 L 48 22 C 50 22 51 23 51 25 L 51 53 C 51 55 50 56 48 56 L 18 56 C 16 56 15 55 15 53 L 15 25 C 15 23 16 22 18 22 Z', fill: '#FEF08A', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 22 30 L 44 30 M 22 38 L 44 38 M 22 46 L 36 46', stroke: INK, strokeWidth: 3.5, strokeLinecap: 'round' },
      { d: 'M 40 14 L 56 30 L 51 35 L 35 19 Z', fill: '#F472B6', stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' },
      { d: 'M 35 19 L 32 16 L 37 21 Z', fill: INK },
    ],
  },

  // 4. Tech & Hardware
  'monitor': {
    id: 'monitor',
    label: 'Desktop Monitor',
    categoryGroup: 'Tech & Media',
    paths: [
      { d: 'M 16 18 L 56 18 C 58 18 60 20 60 22 L 60 44 C 60 46 58 48 56 48 L 16 48 C 14 48 12 46 12 44 L 12 22 C 12 20 14 18 16 18 Z', fill: '#1E293B', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 36 48 L 36 56 M 26 56 L 46 56', stroke: INK, strokeWidth: 4.5, strokeLinecap: 'round' },
      { d: 'M 22 27 L 27 33 L 22 39 M 32 39 L 44 39', fill: 'none', stroke: '#86EFAC', strokeWidth: 3.5, strokeLinecap: 'round' },
    ],
  },
  'smartphone': {
    id: 'smartphone',
    label: 'Smartphone',
    categoryGroup: 'Tech & Media',
    paths: [
      { d: 'M 24 14 L 48 14 C 51 14 53 16 53 19 L 53 53 C 53 56 51 58 48 58 L 24 58 C 21 58 19 56 19 53 L 19 19 C 19 16 21 14 24 14 Z', fill: '#7DD3FC', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 32 18 L 40 18', stroke: INK, strokeWidth: 3.5, strokeLinecap: 'round' },
      { d: 'M 36 53 A 2 2 0 1 0 36 55 A 2 2 0 1 0 36 53 Z', fill: INK },
      { d: 'M 24 24 L 48 24 L 48 48 L 24 48 Z', fill: '#0F172A' },
    ],
  },
  'headphones': {
    id: 'headphones',
    label: 'Studio Headphones',
    categoryGroup: 'Tech & Media',
    paths: [
      { d: 'M 18 36 C 18 24 24 16 36 16 C 48 16 54 24 54 36', fill: 'none', stroke: INK, strokeWidth: 4.5, strokeLinecap: 'round' },
      { d: 'M 14 34 C 14 32 18 32 18 34 L 18 46 C 18 48 14 48 14 46 Z', fill: '#F472B6', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 54 34 C 54 32 58 32 58 34 L 58 46 C 58 48 54 48 54 46 Z', fill: '#F472B6', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
    ],
  },
  'camera': {
    id: 'camera',
    label: 'Retro Camera',
    categoryGroup: 'Tech & Media',
    paths: [
      { d: 'M 14 26 L 24 26 L 27 20 L 45 20 L 48 26 L 58 26 C 60 26 61 27 61 29 L 61 51 C 61 53 60 54 58 54 L 14 54 C 12 54 11 53 11 51 L 11 29 C 11 27 12 26 14 26 Z', fill: '#C4B5FD', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 36 32 A 8 8 0 1 0 36 48 A 8 8 0 1 0 36 32 Z', fill: '#1E293B', stroke: INK, strokeWidth: 3.5 },
      { d: 'M 36 37 A 3 3 0 1 0 36 43 A 3 3 0 1 0 36 37 Z', fill: '#7DD3FC' },
    ],
  },
  'clapperboard': {
    id: 'clapperboard',
    label: 'Film Slate',
    categoryGroup: 'Tech & Media',
    paths: [
      { d: 'M 14 24 L 58 24 L 58 52 C 58 54 56 56 54 56 L 18 56 C 16 56 14 54 14 52 Z', fill: '#1E293B', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 14 16 L 58 16 L 58 24 L 14 24 Z', fill: '#FEF08A', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 24 16 L 20 24 M 36 16 L 32 24 M 48 16 L 44 24', stroke: INK, strokeWidth: 4 },
      { d: 'M 24 38 L 48 38', stroke: '#FFFFFF', strokeWidth: 3.5, strokeLinecap: 'round' },
    ],
  },

  // 5. Momentum & Speed
  'rocket': {
    id: 'rocket',
    label: 'Launch Rocket',
    categoryGroup: 'Momentum',
    paths: [
      { d: 'M 36 14 C 44 20 48 32 47 44 L 25 44 C 24 32 28 20 36 14 Z', fill: '#FFFFFF', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 25 36 L 17 44 L 25 46 Z M 47 36 L 55 44 L 47 46 Z', fill: '#EF4444', stroke: INK, strokeWidth: 3.5, strokeLinejoin: 'round' },
      { d: 'M 36 26 A 4 4 0 1 0 36 34 A 4 4 0 1 0 36 26 Z', fill: '#7DD3FC', stroke: INK, strokeWidth: 3 },
      { d: 'M 32 46 L 36 56 L 40 46', fill: '#F59E0B', stroke: INK, strokeWidth: 3.5, strokeLinejoin: 'round' },
    ],
  },
  'lightning': {
    id: 'lightning',
    label: 'Lightning Bolt',
    categoryGroup: 'Momentum',
    paths: [
      { d: 'M 38 14 L 22 36 L 35 36 L 30 56 L 50 32 L 37 32 Z', fill: '#FDE047', stroke: INK, strokeWidth: 4.5, strokeLinecap: 'round', strokeLinejoin: 'round' },
      { d: 'M 36 20 L 28 34 L 35 34 L 32 46 L 44 32 L 36 32 Z', fill: '#FFFFFF' },
    ],
  },
  'trophy': {
    id: 'trophy',
    label: 'Winner Trophy',
    categoryGroup: 'Momentum',
    paths: [
      { d: 'M 22 18 L 50 18 C 50 32 44 38 36 38 C 28 38 22 32 22 18 Z', fill: '#FDE047', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 22 22 C 16 22 16 32 23 32 M 50 22 C 56 22 56 32 49 32', fill: 'none', stroke: INK, strokeWidth: 4, strokeLinecap: 'round' },
      { d: 'M 36 38 L 36 48 M 26 48 L 46 48 M 22 54 L 50 54', stroke: INK, strokeWidth: 4.5, strokeLinecap: 'round' },
    ],
  },
  'target': {
    id: 'target',
    label: 'Bullseye Target',
    categoryGroup: 'Momentum',
    paths: [
      { d: 'M 36 16 A 20 20 0 1 0 36 56 A 20 20 0 1 0 36 16 Z', fill: '#EF4444', stroke: INK, strokeWidth: 4.5 },
      { d: 'M 36 23 A 13 13 0 1 0 36 49 A 13 13 0 1 0 36 23 Z', fill: '#FFFFFF', stroke: INK, strokeWidth: 3.5 },
      { d: 'M 36 30 A 6 6 0 1 0 36 42 A 6 6 0 1 0 36 30 Z', fill: '#EF4444' },
      { d: 'M 36 12 L 36 16 M 36 56 L 36 60 M 12 36 L 16 36 M 56 36 L 60 36', stroke: INK, strokeWidth: 4, strokeLinecap: 'round' },
    ],
  },
  'hourglass': {
    id: 'hourglass',
    label: 'Sand Hourglass',
    categoryGroup: 'Momentum',
    paths: [
      { d: 'M 22 16 L 50 16 M 22 56 L 50 56', stroke: INK, strokeWidth: 5, strokeLinecap: 'round' },
      { d: 'M 24 18 C 24 30 34 36 36 36 C 38 36 48 30 48 18 Z', fill: '#7DD3FC', stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' },
      { d: 'M 24 54 C 24 42 34 36 36 36 C 38 36 48 42 48 54 Z', fill: '#FDE047', stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' },
      { d: 'M 36 34 L 36 40', stroke: '#F59E0B', strokeWidth: 3, strokeLinecap: 'round' },
    ],
  },

  // 6. Fitness & Wellness
  'dumbbell': {
    id: 'dumbbell',
    label: 'Gym Dumbbell',
    categoryGroup: 'Fitness & Health',
    paths: [
      { d: 'M 18 26 L 18 46 M 23 22 L 23 50 M 49 22 L 49 50 M 54 26 L 54 46', stroke: INK, strokeWidth: 5, strokeLinecap: 'round' },
      { d: 'M 23 36 L 49 36', stroke: INK, strokeWidth: 5.5, strokeLinecap: 'round' },
    ],
  },
  'heart-puffy': {
    id: 'heart-puffy',
    label: 'Puffy Heart',
    categoryGroup: 'Fitness & Health',
    paths: [
      { d: 'M 36 54 C 36 54 18 44 18 30 C 18 21 24 16 31 16 C 34.5 16 36 19 36 19 C 36 19 37.5 16 41 16 C 48 16 54 21 54 30 C 54 44 36 54 36 54 Z', fill: '#FB7185', stroke: INK, strokeWidth: 4.5, strokeLinecap: 'round', strokeLinejoin: 'round' },
      { d: 'M 24 26 C 24 22 28 20 31 20', fill: 'none', stroke: '#FFFFFF', strokeWidth: 3.5, strokeLinecap: 'round' },
    ],
  },
  'sprout-plant': {
    id: 'sprout-plant',
    label: 'Green Sprout',
    categoryGroup: 'Fitness & Health',
    paths: [
      { d: 'M 36 56 C 36 42 36 30 36 24', fill: 'none', stroke: INK, strokeWidth: 4.5, strokeLinecap: 'round' },
      { d: 'M 36 30 C 24 30 20 20 36 18 C 36 24 36 28 36 30 Z', fill: '#86EFAC', stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' },
      { d: 'M 36 24 C 48 24 52 14 36 12 C 36 18 36 22 36 24 Z', fill: '#BEF264', stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' },
    ],
  },

  // 7. Learning & Wisdom
  'book-open': {
    id: 'book-open',
    label: 'Open Book',
    categoryGroup: 'Education',
    paths: [
      { d: 'M 18 24 C 26 21 36 24 36 24 C 36 24 46 21 54 24 L 54 50 C 46 47 36 50 36 50 C 36 50 26 47 18 50 Z', fill: '#FFFFFF', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 36 24 L 36 50', stroke: INK, strokeWidth: 4.5, strokeLinecap: 'round' },
      { d: 'M 23 31 C 27 30 31 31 31 31 M 23 38 C 27 37 31 38 31 38 M 41 31 C 45 30 49 31 49 31 M 41 38 C 45 37 49 38 49 38', stroke: INK, strokeWidth: 3, strokeLinecap: 'round' },
    ],
  },
  'graduation-cap': {
    id: 'graduation-cap',
    label: 'Graduation Cap',
    categoryGroup: 'Education',
    paths: [
      { d: 'M 36 16 L 60 27 L 36 38 L 12 27 Z', fill: '#1E293B', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 22 33 L 22 47 C 22 52 50 52 50 47 L 50 33', fill: '#334155', stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' },
      { d: 'M 52 28 L 56 38 L 54 46', fill: 'none', stroke: '#FDE047', strokeWidth: 3.5, strokeLinecap: 'round' },
    ],
  },
  'feather': {
    id: 'feather',
    label: 'Quill Feather',
    categoryGroup: 'Education',
    paths: [
      { d: 'M 48 14 C 36 14 26 24 24 40 L 22 54 L 30 48 C 46 44 54 30 48 14 Z', fill: '#C4B5FD', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 46 16 L 24 48', stroke: INK, strokeWidth: 4, strokeLinecap: 'round' },
      { d: 'M 34 28 L 40 32 M 30 36 L 36 40', stroke: INK, strokeWidth: 3, strokeLinecap: 'round' },
    ],
  },

  // 8. Daily Life & Rhythm
  'moon-star': {
    id: 'moon-star',
    label: 'Crescent Moon',
    categoryGroup: 'Daily Life',
    paths: [
      { d: 'M 42 18 C 30 18 22 26 22 38 C 22 49 31 54 38 54 C 44 54 48 51 50 48 C 39 48 35 38 35 30 C 35 25 38 22 42 18 Z', fill: '#FDE047', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 48 22 L 50 27 L 55 28 L 51 32 L 52 37 L 48 34 L 44 37 L 45 32 L 41 28 L 46 27 Z', fill: '#FFFFFF', stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' },
    ],
  },
  'sun-smile': {
    id: 'sun-smile',
    label: 'Sunny Smile',
    categoryGroup: 'Daily Life',
    paths: [
      { d: 'M 36 22 A 13 13 0 1 0 36 48 A 13 13 0 1 0 36 22 Z', fill: '#FEF08A', stroke: INK, strokeWidth: 4.5 },
      { d: 'M 36 12 L 36 17 M 36 53 L 36 58 M 15 35 L 20 35 M 52 35 L 57 35 M 21 21 L 25 25 M 47 47 L 51 51 M 21 49 L 25 45 M 47 23 L 51 19', stroke: INK, strokeWidth: 4, strokeLinecap: 'round' },
      { d: 'M 30 32 A 1.5 1.5 0 1 0 30 35 A 1.5 1.5 0 1 0 30 32 Z M 42 32 A 1.5 1.5 0 1 0 42 35 A 1.5 1.5 0 1 0 42 32 Z', fill: INK },
      { d: 'M 31 40 C 33 43 39 43 41 40', fill: 'none', stroke: INK, strokeWidth: 3.5, strokeLinecap: 'round' },
    ],
  },
  'bell-ding': {
    id: 'bell-ding',
    label: 'Alert Bell',
    categoryGroup: 'Daily Life',
    paths: [
      { d: 'M 36 16 C 36 14 34 13 36 13 C 38 13 36 14 36 16 M 22 44 C 24 36 25 24 36 24 C 47 24 48 36 50 44 L 18 44 C 18 44 20 44 22 44 Z', fill: '#FDE047', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 18 44 L 54 44', stroke: INK, strokeWidth: 4.5, strokeLinecap: 'round' },
      { d: 'M 32 48 C 32 52 40 52 40 48', fill: 'none', stroke: INK, strokeWidth: 4, strokeLinecap: 'round' },
    ],
  },
  'shield-badge': {
    id: 'shield-badge',
    label: 'Shield Crest',
    categoryGroup: 'Daily Life',
    paths: [
      { d: 'M 20 18 L 52 18 C 52 36 44 48 36 54 C 28 48 20 36 20 18 Z', fill: '#38BDF8', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 36 22 L 36 50 M 24 30 L 48 30', stroke: '#FFFFFF', strokeWidth: 3.5, strokeLinecap: 'round' },
    ],
  },
  'car': {
    id: 'car',
    label: 'City Car',
    categoryGroup: 'Daily Life',
    paths: [
      { d: 'M 16 38 L 22 26 C 24 23 27 22 30 22 L 42 22 C 45 22 48 23 50 26 L 56 38 L 58 46 L 14 46 Z', fill: '#F472B6', stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' },
      { d: 'M 24 27 L 48 27 L 52 36 L 20 36 Z', fill: '#0F172A' },
      { d: 'M 22 47 A 5 5 0 1 0 22 55 A 5 5 0 1 0 22 47 Z M 50 47 A 5 5 0 1 0 50 55 A 5 5 0 1 0 50 47 Z', fill: '#E2E8F0', stroke: INK, strokeWidth: 4 },
    ],
  },

  // 9. Extra Playful Staples & Compatibility Aliases
  'flame': {
    id: 'flame',
    label: 'Urgent Flame',
    categoryGroup: 'Momentum',
    paths: [
      { d: 'M 36 16 C 42 24 48 30 48 40 C 48 48 42 56 36 56 C 30 56 24 48 24 40 C 24 32 30 26 32 20 C 34 26 36 28 36 16 Z', fill: '#EF4444', stroke: INK, strokeWidth: 4.5, strokeLinecap: 'round', strokeLinejoin: 'round' },
      { d: 'M 36 28 C 40 34 42 38 42 43 C 42 48 39 52 36 52 C 33 52 30 48 30 43 C 30 38 33 34 34 30 Z', fill: '#FDE047' },
    ],
  },
  'sparkle': {
    id: 'sparkle',
    label: 'Sparkle Star',
    categoryGroup: 'Daily Life',
    paths: [
      { d: 'M 36 16 C 36 28 40 32 52 36 C 40 40 36 44 36 56 C 36 44 32 40 20 36 C 32 32 36 28 36 16 Z', fill: '#FDE047', stroke: INK, strokeWidth: 4.5, strokeLinecap: 'round', strokeLinejoin: 'round' },
      { d: 'M 36 22 C 36 30 38 34 46 36 C 38 38 36 42 36 50 C 36 42 34 38 26 36 C 34 34 36 30 36 22 Z', fill: '#FFFFFF' },
    ],
  },
  'check': {
    id: 'check',
    label: 'Completed Stamp',
    categoryGroup: 'Tasks & Notes',
    paths: [
      { d: 'M 20 36 L 32 48 L 52 22', fill: 'none', stroke: INK, strokeWidth: 6, strokeLinecap: 'round', strokeLinejoin: 'round' },
    ],
  },
};

// Aliases for seamless backward compatibility
STICKER_ICONS['bolt'] = STICKER_ICONS['lightning'];
STICKER_ICONS['heart'] = STICKER_ICONS['heart-puffy'];
STICKER_ICONS['coffee'] = STICKER_ICONS['coffee-cup'];
STICKER_ICONS['book'] = STICKER_ICONS['book-open'];
STICKER_ICONS['sun'] = STICKER_ICONS['sun-smile'];
STICKER_ICONS['moon'] = STICKER_ICONS['moon-star'];
STICKER_ICONS['smile'] = STICKER_ICONS['sun-smile'];
STICKER_ICONS['code'] = STICKER_ICONS['monitor'];
STICKER_ICONS['briefcase'] = STICKER_ICONS['banknote'];
STICKER_ICONS['flag'] = STICKER_ICONS['target'];
STICKER_ICONS['star'] = STICKER_ICONS['trophy'];

/**
 * Category-to-Sticker default recommendation mapping
 */
export const CATEGORY_STICKER_MAP: Record<
  ActivityCategory,
  { shape: BackingShape; colorId: string; iconKey: string }
> = {
  University: { shape: 'squircle', colorId: 'sky', iconKey: 'book-open' },
  Work: { shape: 'pill', colorId: 'mint', iconKey: 'bar-chart' },
  Shift: { shape: 'blob-tall', colorId: 'peach', iconKey: 'lightning' },
  Health: { shape: 'blob-round', colorId: 'bubblegum', iconKey: 'dumbbell' },
  Faith: { shape: 'blob-organic', colorId: 'lavender', iconKey: 'moon-star' },
  Business: { shape: 'blob-wave', colorId: 'butter', iconKey: 'rocket' },
  Personal: { shape: 'blob-scalloped', colorId: 'vanilla', iconKey: 'coffee-cup' },
  Other: { shape: 'blob-round', colorId: 'taro', iconKey: 'sparkle' },
};

export function getStickerColor(id?: string): StickerPaletteColor {
  const match = PALETTE_COLORS.find(c => c.id === id);
  return match || PALETTE_COLORS[0];
}

export function getRecommendedSticker(category: ActivityCategory | string, isUrgent?: boolean, isStandingRoutine?: boolean) {
  if (isUrgent) {
    return {
      shape: 'starburst' as BackingShape,
      colorId: 'coral',
      iconKey: 'flame',
    };
  }
  if (isStandingRoutine) {
    return {
      shape: 'blob-wave' as BackingShape,
      colorId: 'butter',
      iconKey: 'coffee-cup',
    };
  }
  const matched = (CATEGORY_STICKER_MAP as Record<string, { shape: BackingShape; colorId: string; iconKey: string }>)[category];
  return matched || { shape: 'blob-round', colorId: 'mint', iconKey: 'sparkle' };
}
