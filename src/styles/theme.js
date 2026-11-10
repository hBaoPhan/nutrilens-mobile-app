export const COLORS = {
  primary: '#0D9488', // NutriLens Emerald Teal
  primaryDark: '#0F766E',
  primaryLight: '#CCFBF1',
  primarySoft: '#F0FDFA',

  accent: '#F59E0B', // Energetic Amber
  accentDark: '#D97706',
  accentLight: '#FEF3C7',

  // Meal types
  breakfast: '#F59E0B', // Sunrise Amber
  lunch: '#EAB308',     // Noon Yellow
  dinner: '#EA580C',    // Dusk Amber/Orange

  // Nutrition Macros
  protein: '#3B82F6',   // Blue
  proteinBg: '#DBEAFE',
  carbs: '#F97316',     // Orange
  carbsBg: '#FFEDD5',
  fat: '#10B981',       // Green
  fatBg: '#D1FAE5',

  // Surfaces & Backgrounds
  background: '#F8FAF8',
  card: '#FFFFFF',
  cardAlt: '#E6F0F5',   // Slate Tint
  cardMuted: '#F1F5F9',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',

  // Text
  text: '#0F172A',      // Slate 900
  textSecondary: '#334155',
  textMuted: '#64748B',
  textLight: '#94A3B8',
  textWhite: '#FFFFFF',

  // Status & Feedback
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  dangerLight: '#FEE2E2',

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.55)',
  overlayDark: 'rgba(0, 0, 0, 0.75)',
  overlayGlass: 'rgba(255, 255, 255, 0.85)',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
};

export const RADIUS = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  xxl: 24,
  full: 9999,
};

export const SHADOWS = {
  card: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  elevated: {
    shadowColor: '#0D9488',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  modal: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
};
