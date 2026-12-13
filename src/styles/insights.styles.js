import { StyleSheet } from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOWS } from './theme';

export const insightsStyles = StyleSheet.create({
  headerCard: {
    backgroundColor: COLORS.cardAlt,
    borderRadius: RADIUS.xl,
    padding: SPACING.base,
    marginBottom: SPACING.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#D4E6F1',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
  },
  headerSub: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  goalPill: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    ...SHADOWS.card,
  },
  goalPillText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },

  // KPI Summary Strip
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: SPACING.base,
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
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: 4,
    textAlign: 'center',
  },
  kpiValue: {
    fontSize: 19,
    fontWeight: '900',
    color: COLORS.text,
  },
  kpiUnit: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 2,
  },

  // Bar Chart Card
  chartCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    padding: SPACING.base,
    marginBottom: SPACING.base,
    ...SHADOWS.card,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  chartWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SPACING.xs,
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
    gap: 5,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },

  // Weekly Trend & Advice Card (Unity 6ebfc83)
  assessmentCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    padding: SPACING.base,
    marginBottom: SPACING.base,
    borderWidth: 1,
    borderColor: COLORS.primaryLight,
    ...SHADOWS.card,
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
    backgroundColor: '#D1FAE5',
  },
  assessmentBadgeSurplus: {
    backgroundColor: '#FFEDD5',
  },
  assessmentBadgeDeficit: {
    backgroundColor: '#E0F2FE',
  },
  assessmentBadgeNeutral: {
    backgroundColor: '#F1F5F9',
  },
  assessmentBadgeText: {
    fontSize: 13,
    fontWeight: '800',
  },
  assessmentBadgeTextBalanced: {
    color: '#065F46',
  },
  assessmentBadgeTextSurplus: {
    color: '#9A3412',
  },
  assessmentBadgeTextDeficit: {
    color: '#0369A1',
  },
  assessmentBadgeTextNeutral: {
    color: '#475569',
  },
  assessmentStats: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: 6,
    flexShrink: 1,
  },
  assessmentAdvice: {
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 21,
    marginBottom: SPACING.md,
    flexShrink: 1,
  },
  assessmentCtaBtn: {
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryLight,
    borderRadius: RADIUS.lg,
    paddingVertical: 11,
    paddingHorizontal: SPACING.base,
    alignItems: 'center',
  },
  assessmentCtaText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primaryDark,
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
    backgroundColor: COLORS.primary,
  },
  dayBadgeName: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
  },
  dayBadgeNameToday: {
    color: COLORS.textWhite,
  },
  dayBadgeDate: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  dayBadgeDateToday: {
    color: COLORS.primaryLight,
  },
  dayKcalText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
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
  },

  // Guest Empty State
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    padding: SPACING.xl,
    alignItems: 'center',
    marginTop: SPACING.base,
    ...SHADOWS.card,
  },
  emptyEmoji: {
    fontSize: 48,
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
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: SPACING.lg,
  },
  emptyBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  emptyBtnText: {
    color: COLORS.textWhite,
    fontSize: 14,
    fontWeight: '700',
  },
});
