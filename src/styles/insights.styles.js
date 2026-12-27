import { StyleSheet } from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOWS, TYPOGRAPHY } from './theme';

export const insightsStyles = StyleSheet.create({
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
    color: COLORS.text,
  },
  headerSub: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 2,
    ...TYPOGRAPHY.tabularNums,
  },
  goalPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.card,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  goalPillText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
    ...TYPOGRAPHY.tabularNums,
  },

  // KPI Summary Strip
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: SPACING.md,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 4,
    textAlign: 'center',
  },
  kpiValue: {
    fontSize: 19,
    fontWeight: '900',
    color: COLORS.text,
    ...TYPOGRAPHY.tabularNums,
  },
  kpiUnit: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 2,
  },

  // Bar Chart Card
  chartCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    padding: SPACING.base,
    marginBottom: SPACING.md,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  chartWrapper: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SPACING.xs,
    overflow: 'hidden',
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 14,
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },

  // Weekly Trend & Advice Card
  assessmentCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    padding: SPACING.base,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  assessmentHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  assessmentBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.sm,
  },
  assessmentBadgeBalanced: {
    backgroundColor: COLORS.successBg,
  },
  assessmentBadgeSurplus: {
    backgroundColor: COLORS.primarySoft,
  },
  assessmentBadgeDeficit: {
    backgroundColor: COLORS.waterBg,
  },
  assessmentBadgeNeutral: {
    backgroundColor: COLORS.cardMuted,
  },
  assessmentBadgeText: {
    fontSize: 13,
    fontWeight: '800',
  },
  assessmentBadgeTextBalanced: {
    color: COLORS.success,
  },
  assessmentBadgeTextSurplus: {
    color: COLORS.primary,
  },
  assessmentBadgeTextDeficit: {
    color: COLORS.waterDark,
  },
  assessmentBadgeTextNeutral: {
    color: COLORS.textSecondary,
  },
  assessmentStats: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: 6,
    flexShrink: 1,
    ...TYPOGRAPHY.tabularNums,
  },
  assessmentAdvice: {
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 21,
    marginBottom: SPACING.md,
    flexShrink: 1,
  },
  assessmentCtaBtn: {
    backgroundColor: COLORS.surfaceInverse,
    minHeight: 44,
    borderRadius: RADIUS.lg,
    paddingVertical: 11,
    paddingHorizontal: SPACING.base,
    alignItems: 'center',
    justifyContent: 'center',
  },
  assessmentCtaText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textInverse,
  },

  // Daily Breakdown List
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  dayRowCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...SHADOWS.card,
  },
  dayRowToday: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  dayRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  dayBadge: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.cardMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayBadgeToday: {
    backgroundColor: COLORS.surfaceInverse,
  },
  dayBadgeName: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.text,
  },
  dayBadgeNameToday: {
    color: COLORS.textInverse,
  },
  dayBadgeDate: {
    fontSize: 11,
    color: COLORS.textMuted,
    ...TYPOGRAPHY.tabularNums,
  },
  dayBadgeDateToday: {
    color: COLORS.textInverseMuted,
  },
  dayKcalText: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.text,
    ...TYPOGRAPHY.tabularNums,
  },
  dayMealCount: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  deltaBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  deltaText: {
    fontSize: 12,
    fontWeight: '800',
    ...TYPOGRAPHY.tabularNums,
  },

  // Guest Empty State
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    padding: SPACING.xl,
    alignItems: 'center',
    marginTop: SPACING.md,
    ...SHADOWS.card,
  },
  emptyIconBadge: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.cardMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 6,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.lg,
  },
  emptyBtn: {
    backgroundColor: COLORS.surfaceInverse,
    minHeight: 46,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBtnText: {
    color: COLORS.textInverse,
    fontSize: 15,
    fontWeight: '800',
  },
});
