import { StyleSheet } from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOWS, TYPOGRAPHY } from './theme';

export const homeStyles = StyleSheet.create({
  scrollContentPad: {
    paddingBottom: 128,
  },

  // Greeting Header
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  headerLeft: {
    flex: 1,
    paddingRight: SPACING.sm,
  },
  headerActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  greetingTitle: {
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.4,
    color: COLORS.text,
  },
  greetingSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 2,
  },

  // Hero Volumetric Calibration Arc Card (Unified Calories + Macros)
  gaugeCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    padding: SPACING.base,
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  gaugeTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  gaugeTopTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  gaugeStatusPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.successBg,
  },
  gaugeStatusText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.success,
    ...TYPOGRAPHY.tabularNums,
  },
  gaugeWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginTop: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  gaugeCenterInfo: {
    position: 'absolute',
    bottom: 12,
    alignItems: 'center',
  },
  gaugeFlameIcon: {
    marginBottom: 4,
  },
  kcalBigText: {
    fontSize: 42,
    fontWeight: '900',
    letterSpacing: -1.2,
    color: COLORS.text,
    lineHeight: 46,
    ...TYPOGRAPHY.tabularNums,
  },
  kcalSubText: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
    marginTop: 4,
    ...TYPOGRAPHY.tabularNums,
  },
  gaugeDivider: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
  },

  // Macro Metrics Row (Tabular Aligned Columns)
  macroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: SPACING.md,
  },
  macroCol: {
    flex: 1,
  },
  macroHeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  macroLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  macroPercent: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    ...TYPOGRAPHY.tabularNums,
  },
  macroBarTrack: {
    width: '100%',
    height: 6,
    backgroundColor: COLORS.cardMuted,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
    marginBottom: 6,
  },
  macroBarFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  macroValue: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
    ...TYPOGRAPHY.tabularNums,
  },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.2,
    color: COLORS.text,
  },
  historyLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },

  // Quick Meal Summary Cards (Fixed Per-Meal Top Identity Ribbons)
  mealCardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: SPACING.md,
  },
  quickMealCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderTopWidth: 3,
  },
  quickMealHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  quickMealTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  quickMealKcalRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 3,
  },
  quickMealKcal: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.text,
    ...TYPOGRAPHY.tabularNums,
  },
  quickMealUnit: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },

  // Water Intake Tracker Card (Calibrated 9-Segment Volumetric Scale)
  waterCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.base,
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  waterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: SPACING.md,
  },
  waterHeaderContent: {
    flex: 1,
    minWidth: 0,
  },
  waterTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  waterIconBadge: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.waterBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waterTitle: {
    flexShrink: 1,
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  waterSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
    ...TYPOGRAPHY.tabularNums,
  },
  waterAmount: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.water,
    textAlign: 'right',
    flexShrink: 0,
    ...TYPOGRAPHY.tabularNums,
  },
  waterSegmentsRow: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: SPACING.md,
  },
  waterSegment: {
    flex: 1,
    height: 8,
    borderRadius: 3,
    backgroundColor: COLORS.waterBg,
  },
  waterSegmentFilled: {
    backgroundColor: COLORS.water,
  },
  waterActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  waterAddBtn: {
    flex: 1,
    minHeight: 42,
    backgroundColor: COLORS.waterBg,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waterAddBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.waterDark,
    ...TYPOGRAPHY.tabularNums,
  },
  waterResetBtn: {
    minHeight: 42,
    paddingHorizontal: 14,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.cardMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waterResetBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
  },

  // Theme-Adaptive AI Meal Recommendation Card
  recommendCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.base,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  recommendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: SPACING.sm,
  },
  recommendAiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  recommendAiText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  recommendMealBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    ...TYPOGRAPHY.tabularNums,
  },
  recommendDishRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: SPACING.xs,
    backgroundColor: COLORS.cardMuted,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  recommendDishInfo: {
    flex: 1,
    minWidth: 0,
  },
  recommendDishTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  recommendDishSub: {
    fontSize: 13,
    color: COLORS.success,
    fontWeight: '700',
    marginTop: 3,
    ...TYPOGRAPHY.tabularNums,
  },
  recommendRationaleBox: {
    backgroundColor: COLORS.cardMuted,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    marginTop: 6,
  },
  recommendRationale: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  recommendComboContainer: {
    marginTop: 6,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.cardMuted,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    gap: 8,
  },
  recommendComboHeader: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: COLORS.textMuted,
  },
  recommendComboItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  recommendComboItemInfo: {
    flex: 1,
    minWidth: 0,
  },
  recommendComboItemName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  recommendComboItemMeta: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 1,
    ...TYPOGRAPHY.tabularNums,
  },
  recommendAllergyGuardBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginVertical: SPACING.xs,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
  },
  recommendAllergyGuardTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  recommendAllergyGuardTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 3,
  },
  recommendAllergyGuardBody: {
    fontSize: 13,
    lineHeight: 19,
  },

  // Daily Nutrition Tip Card
  tipCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.base,
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  tipBadge: {
    backgroundColor: COLORS.successBg,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  tipBadgeText: {
    color: COLORS.success,
    fontSize: 12,
    fontWeight: '800',
  },
  tipRefreshBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.cardMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipContentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  tipIconCircle: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.successBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipTextWrapper: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },
  tipDescription: {
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 21,
  },
});
