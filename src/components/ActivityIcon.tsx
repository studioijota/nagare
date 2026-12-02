import React from 'react';
import {
  BookIcon,
  BroomIcon,
  CartIcon,
  DumbbellIcon,
  Icon,
  LaptopIcon,
  LeafIcon,
  PillIcon,
  ShowerIcon,
  SleepIcon,
  SparkIcon,
  UtensilsIcon,
  WalkIcon,
} from '../icons/src';

const ICON_MAP: Record<string, Icon> = {
  pill: PillIcon,
  dumbbell: DumbbellIcon,
  laptop: LaptopIcon,
  book: BookIcon,
  broom: BroomIcon,
  utensils: UtensilsIcon,
  leaf: LeafIcon,
  shower: ShowerIcon,
  cart: CartIcon,
  walk: WalkIcon,
  spark: SparkIcon,
  sleep: SleepIcon,
};

// Keeps routines saved previously in localStorage working with the new monochrome SVGs
const LEGACY_EMOJI_MAP: Record<string, string> = {
  '💊': 'pill',
  '🏋️': 'dumbbell',
  '💻': 'laptop',
  '📚': 'book',
  '🧹': 'broom',
  '🍽️': 'utensils',
  '🌿': 'leaf',
  '🚿': 'shower',
  '🛒': 'cart',
  '🚶': 'walk',
  '🎨': 'spark',
  '😴': 'sleep',
};

interface ActivityIconProps {
  name: string;
  size?: number;
  className?: string;
}

export const ActivityIcon: React.FC<ActivityIconProps> = ({
  name,
  size = 20,
  className,
}) => {
  const key = LEGACY_EMOJI_MAP[name] ?? name;
  const Component = ICON_MAP[key] ?? LeafIcon;
  return <Component size={size} className={className} aria-hidden="true" />;
};
