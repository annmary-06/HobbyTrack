import {
  Palette,
  Music,
  Dumbbell,
  BookOpen,
  Camera,
  UtensilsCrossed,
  Sprout,
  Cpu,
  Gamepad2,
  Sparkles,
} from 'lucide-react';

export const HOBBY_CATEGORIES = [
  {
    name: 'Art and Creativity',
    icon: Palette,
    bg: 'bg-pastel-peach',
    text: 'text-orange-700',
    border: 'border-orange-200',
    hex: '#F4A261',
    gradient: 'from-orange-100 via-amber-50 to-rose-100',
  },
  {
    name: 'Music',
    icon: Music,
    bg: 'bg-pastel-lavender',
    text: 'text-violet-700',
    border: 'border-violet-200',
    hex: '#8B5CF6',
    gradient: 'from-violet-100 via-purple-50 to-indigo-100',
  },
  {
    name: 'Sports and Fitness',
    icon: Dumbbell,
    bg: 'bg-pastel-mint',
    text: 'text-sage-700',
    border: 'border-sage-200',
    hex: '#2D6A4F',
    gradient: 'from-emerald-100 via-teal-50 to-sage-100',
  },
  {
    name: 'Reading and Writing',
    icon: BookOpen,
    bg: 'bg-pastel-butter',
    text: 'text-amber-800',
    border: 'border-amber-200',
    hex: '#D97706',
    gradient: 'from-amber-100 via-yellow-50 to-orange-50',
  },
  {
    name: 'Photography',
    icon: Camera,
    bg: 'bg-pastel-sky',
    text: 'text-sky-700',
    border: 'border-sky-200',
    hex: '#0284C7',
    gradient: 'from-sky-100 via-cyan-50 to-blue-100',
  },
  {
    name: 'Cooking',
    icon: UtensilsCrossed,
    bg: 'bg-pastel-blush',
    text: 'text-rose-700',
    border: 'border-rose-200',
    hex: '#E11D48',
    gradient: 'from-rose-100 via-pink-50 to-orange-50',
  },
  {
    name: 'Gardening',
    icon: Sprout,
    bg: 'bg-emerald-100',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
    hex: '#10B981',
    gradient: 'from-lime-100 via-emerald-50 to-green-100',
  },
  {
    name: 'Technology',
    icon: Cpu,
    bg: 'bg-indigo-100',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    hex: '#4F46E5',
    gradient: 'from-indigo-100 via-slate-50 to-sky-100',
  },
  {
    name: 'Gaming',
    icon: Gamepad2,
    bg: 'bg-fuchsia-100',
    text: 'text-fuchsia-700',
    border: 'border-fuchsia-200',
    hex: '#C026D3',
    gradient: 'from-fuchsia-100 via-purple-50 to-pink-100',
  },
  {
    name: 'Other Interests',
    icon: Sparkles,
    bg: 'bg-teal-100',
    text: 'text-teal-700',
    border: 'border-teal-200',
    hex: '#0D9488',
    gradient: 'from-teal-100 via-emerald-50 to-cyan-50',
  },
];

export const CATEGORY_MAP = HOBBY_CATEGORIES.reduce((acc, cat) => {
  acc[cat.name] = cat;
  return acc;
}, {});

export const GOAL_TARGET_TYPES = [
  'hours',
  'sessions',
  'books',
  'projects',
  'chapters',
  'recipes',
  'photos',
  'miles',
  'pieces',
];

export const CHART_COLORS = [
  '#2D6A4F',
  '#52B788',
  '#74C69D',
  '#F4A261',
  '#6366F1',
  '#0EA5E9',
  '#EC4899',
  '#F59E0B',
];

export const formatDuration = (totalMinutes = 0) => {
  const mins = Math.max(0, Math.round(Number(totalMinutes) || 0));
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  if (hours === 0) return `${rem}m`;
  if (rem === 0) return `${hours}h`;
  return `${hours}h ${rem}m`;
};

export const formatHoursDecimal = (totalMinutes = 0) => {
  const hrs = (Number(totalMinutes) || 0) / 60;
  return Number.isInteger(hrs) ? `${hrs}` : hrs.toFixed(1);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const toDateInputValue = (dateStr) => {
  if (!dateStr) return new Date().toISOString().split('T')[0];
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().split('T')[0];
  return d.toISOString().split('T')[0];
};
