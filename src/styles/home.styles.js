import { StyleSheet } from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOWS } from './theme';

export const homeStyles = StyleSheet.create({
  headerCard: {
    backgroundColor: COLORS.cardAlt,
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    marginBottom: SPACING.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#D4E6F1',
  },
  headerLeft: {
    flex: 1,
  },
  greetingTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  greetingSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  avatarPill: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  avatarEmoji: {
    fontSize: 22,
  },

  // Calorie Gauge Card
  gaugeCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.base,
    ...SHADOWS.card,
  },
  gaugeWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SPACING.sm,
    width: '100%',
    height: 180,
  },
  gaugeCenterInfo: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    top: 45,
  },
  flameIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  kcalBigText: {
    fontSize: 42,
    fontWeight: '900',
    color: COLORS.text,
    lineHeight: 48,
  },
  kcalSubText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
    marginTop: 2,
  },
  kcalGoalBadge: {
    marginTop: 8,
    backgroundColor: COLORS.cardMuted,
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  kcalGoalText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },

  // Macro Metrics Row
  macroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  macroCol: {
    flex: 1,
    alignItems: 'center',
  },
  macroLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
    marginBottom: 6,
  },
  macroBarTrack: {
    width: 54,
    height: 5,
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
    fontWeight: '700',
    color: COLORS.text,
  },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  historyLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },

  // Quick Meal Cards
  mealCardsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: SPACING.base,
  },
  quickMealCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOWS.card,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  quickMealIconWrapper: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  quickMealIconEmoji: {
    fontSize: 18,
  },
  quickMealTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  quickMealKcal: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },
  quickMealUnit: {
    fontSize: 10,
    fontWeight: '500',
    color: COLORS.textMuted,
  },

  // Daily Nutrition Tip Card
  tipCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.base,
    marginBottom: SPACING.base,
    ...SHADOWS.card,
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  tipBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  tipBadgeText: {
    color: COLORS.primaryDark,
    fontSize: 10,
    fontWeight: '800',
  },
  tipRefreshBtn: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipContentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  tipIconCircle: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    backgroundColor: '#E6F4EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipIconEmoji: {
    fontSize: 22,
  },
  tipTextWrapper: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  tipDescription: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 18,
  },

  // AI RAG Recommendation Card
  recommendCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.base,
    marginBottom: SPACING.base,
    borderWidth: 1.5,
    borderColor: '#CCFBF1',
    ...SHADOWS.card,
  },
  recommendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  recommendAiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  recommendAiText: {
    color: '#B45309',
    fontSize: 11,
    fontWeight: '800',
  },
  recommendMealBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  recommendDishRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: SPACING.sm,
    backgroundColor: COLORS.cardMuted,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  recommendDishEmoji: {
    fontSize: 32,
  },
  recommendDishInfo: {
    flex: 1,
  },
  recommendDishTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  recommendDishSub: {
    fontSize: 13,
    color: COLORS.primaryDark,
    fontWeight: '600',
    marginTop: 3,
  },
  recommendRationaleBox: {
    backgroundColor: COLORS.cardMuted,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    marginTop: 4,
  },
  recommendRationale: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },

  // Water Intake Tracker Card (Ocean Sky Blue #0EA5E9)
  waterCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.base,
    marginBottom: SPACING.base,
    borderWidth: 1,
    borderColor: COLORS.waterBg,
    ...SHADOWS.card,
  },
  waterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: SPACING.sm,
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
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.waterBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waterIconEmoji: {
    fontSize: 20,
  },
  waterTitle: {
    flexShrink: 1,
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  waterSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 3,
  },
  waterAmount: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.waterDark,
    textAlign: 'right',
    flexShrink: 0,
  },
  waterTrack: {
    width: '100%',
    height: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.waterBg,
    overflow: 'hidden',
    marginBottom: SPACING.md,
  },
  waterFill: {
    height: '100%',
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.water,
  },
  waterActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  waterAddBtn: {
    flex: 1,
    backgroundColor: COLORS.waterBg,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  waterAddBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.waterDark,
  },
  waterResetBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.cardMuted,
    alignItems: 'center',
  },
  waterResetBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
});
