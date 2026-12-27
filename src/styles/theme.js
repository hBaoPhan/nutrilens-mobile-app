export const LIGHT_COLORS = {
  // Brand & Energy Accent (Culinary Precision — International Orange)
  primary: '#E04F26',
  primaryDark: '#B93D1A',
  primaryLight: '#FCD5C8',
  primarySoft: '#FDECE6',

  // Matte Graphite Shell / High-Contrast Surface Inverse
  surfaceInverse: '#1D2320',
  surfaceInverseMuted: '#2A342F',
  surfaceInverseBorder: '#3A4740',
  textInverse: '#F7F8F6',
  textInverseMuted: '#CBD5E1',

  // Clinical Chatbot & RAG Accent (Graphite + Clinical Jade)
  chatbotPrimary: '#1D2320',
  chatbotOnline: '#34D399',
  chatbotSurface: '#E9F5EE',

  // Secondary Accents
  accent: '#D97706',
  accentDark: '#B45309',
  accentLight: '#FEF3C7',
  wizardGold: '#D97706',
  wizardPurple: '#4F46E5',

  // Volumetric Cyan (Hydration & AR LiDAR 3D)
  water: '#0284C7',
  waterDark: '#0369A1',
  waterBg: '#E0F2FE',

  // Per-Meal Identity Ribbons (Fixed 1-Second Scan Recognition)
  breakfast: '#E04F26',
  lunch: '#15803D',
  dinner: '#0284C7',

  // Nutrition Macros (High-Contrast Accessible Series)
  protein: '#0284C7',
  proteinBg: '#E0F2FE',
  carbs: '#E04F26',
  carbsBg: '#FDECE6',
  fat: '#15803D',
  fatBg: '#DCFCE7',

  // Calendar & Weekly Insights Status
  goalAchieved: '#15803D',
  goalWarning: '#E04F26',
  goalDeficit: '#0284C7',
  goalNone: '#CBD5E1',

  // Daylight Titanium Surfaces & Hairlines
  background: '#F3F4F1',
  card: '#FFFFFF',
  cardAlt: '#EAEDE7',
  cardMuted: '#ECEFE9',
  border: '#DDE1DB',
  borderLight: '#E8EBE6',

  // Typography Ink (>= 4.5:1 Contrast)
  text: '#1D2320',
  textSecondary: '#434D48',
  textMuted: '#5C6660',
  textLight: '#7A857F',
  textWhite: '#FFFFFF',

  // Quarantined Semantic Status (Crimson reserved strictly for Allergy / Destructive)
  success: '#15803D',
  successBg: '#DCFCE7',
  warning: '#B45309',
  warningBg: '#FEF3C7',
  danger: '#B91C1C',
  dangerLight: '#FEE2E2',

  // Overlays & Scrims
  overlay: 'rgba(17, 21, 19, 0.58)',
  overlayDark: 'rgba(11, 15, 13, 0.78)',
  overlayGlass: 'rgba(255, 255, 255, 0.9)',
};

export const DARK_COLORS = {
  ...LIGHT_COLORS,
  primary: '#F2643A',
  primaryDark: '#FF8561',
  primaryLight: '#5C2617',
  primarySoft: 'rgba(242, 100, 58, 0.16)',

  surfaceInverse: '#E8ECE9',
  surfaceInverseMuted: '#D4DBD6',
  surfaceInverseBorder: '#B9C4BE',
  textInverse: '#111513',
  textInverseMuted: '#434D48',

  chatbotPrimary: '#1A201D',
  chatbotOnline: '#34D399',
  chatbotSurface: 'rgba(52, 211, 153, 0.14)',

  water: '#38BDF8',
  waterDark: '#7DD3FC',
  waterBg: 'rgba(56, 189, 248, 0.15)',

  breakfast: '#F2643A',
  lunch: '#34D399',
  dinner: '#38BDF8',

  protein: '#38BDF8',
  proteinBg: 'rgba(56, 189, 248, 0.15)',
  carbs: '#F2643A',
  carbsBg: 'rgba(242, 100, 58, 0.16)',
  fat: '#34D399',
  fatBg: 'rgba(52, 211, 153, 0.16)',

  goalAchieved: '#34D399',
  goalWarning: '#F2643A',
  goalDeficit: '#38BDF8',
  goalNone: '#3B4540',

  background: '#111513',
  card: '#1A201D',
  cardAlt: '#212925',
  cardMuted: '#232B27',
  border: '#2B3530',
  borderLight: '#222A26',

  text: '#F2F5F3',
  textSecondary: '#C2CCC6',
  textMuted: '#8D9A93',
  textLight: '#6F7C75',
  textWhite: '#FFFFFF',

  success: '#34D399',
  successBg: 'rgba(52, 211, 153, 0.16)',
  warning: '#FBBF24',
  warningBg: 'rgba(251, 191, 36, 0.16)',
  danger: '#F87171',
  dangerLight: 'rgba(248, 113, 113, 0.16)',
};

// Default static export (Light Culinary Precision) for backward compatibility
export const COLORS = LIGHT_COLORS;

export function getThemeColors(mode = 'light') {
  return mode === 'dark' ? DARK_COLORS : LIGHT_COLORS;
}

export const TYPOGRAPHY = {
  tabularNums: {
    fontVariant: ['tabular-nums'],
  },
  heroDisplay: {
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: -1.1,
    fontVariant: ['tabular-nums'],
  },
  h1: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  h2: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
  },
  micro: {
    fontSize: 12,
    fontWeight: '700',
  },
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
  xl: 16,
  xxl: 22,
  full: 9999,
};

// Elevation discipline: standard cards use 1px hairline borders; shadows reserved for floating FABs & modals
export const SHADOWS = {
  card: {
    borderWidth: 1,
    borderColor: LIGHT_COLORS.border,
  },
  elevated: {
    shadowColor: '#E04F26',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 6,
  },
  modal: {
    shadowColor: '#0B0F0D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 20,
    elevation: 10,
  },
};
