import React from 'react';
import { BackingShape } from '../types';
import { StickerCustomizerPanel } from './StickerCustomizerPanel';

export interface StickerPickerProps {
  shape?: BackingShape;
  colorId?: string;
  accentColor?: string;
  icon?: string;
  onChange: (updates: {
    shape?: BackingShape;
    colorId?: string;
    accentColor?: string;
    icon?: string;
  }) => void;
  title?: string;
  mode?: 'embedded' | 'compact' | 'popover';
  onClose?: () => void;
  className?: string;
}

export const StickerPicker: React.FC<StickerPickerProps> = (props) => {
  return <StickerCustomizerPanel {...props} />;
};

export default StickerPicker;
