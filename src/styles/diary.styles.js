import { StyleSheet } from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOWS } from './theme';

export const diaryStyles = StyleSheet.create({
  // Date Strip
  dateStripContainer: {
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.md,
  },
  dateStripContent: {
    paddingHorizontal: SPACING.lg,
    gap: 8,
  },
  dateItem: {
    width: 58,
    height: 72,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  dateItemSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primaryDark,
  },
  dateItemDayName: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
  },
  dateItemDayNameSelected: {
    color: '#CCFBF1',
  },
  dateItemDayNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 2,
  },
  dateItemDayNumberSelected: {
    color: COLORS.textWhite,
  },
  todayIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.accent,
    marginTop: 3,
  },

  // Meal Filter Tabs
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    gap: 8,
    marginBottom: SPACING.base,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.cardMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterTabActive: {
    backgroundColor: COLORS.primary,
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  filterTabTextActive: {
    color: COLORS.textWhite,
  },

  // Meal Log Card
  mealCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.base,
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  mealHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
    paddingBottom: SPACING.xs,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  mealHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mealTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  mealTypeBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  mealTimeText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  mealDeleteBtn: {
    padding: 4,
  },

  // Dish items in log
  dishRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
    gap: 10,
  },
  dishEmoji: {
    fontSize: 24,
  },
  dishInfo: {
    flex: 1,
  },
  dishTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  dishMetrics: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 1,
  },

  // Summary Metrics inside Card
  cardSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  cardKcalTotal: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.text,
  },
  macroPillsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  macroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  macroPillText: {
    fontSize: 11,
    fontWeight: '700',
  },

  // Burn Exercise Footer
  exerciseFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: SPACING.sm,
    backgroundColor: '#F0FDF4',
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.md,
  },
  exerciseText: {
    fontSize: 11,
    color: '#15803D',
    fontWeight: '600',
  },

  // Empty State
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.lg,
    ...SHADOWS.card,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: SPACING.lg,
  },
  emptyActionBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  emptyActionBtnText: {
    color: COLORS.textWhite,
    fontSize: 14,
    fontWeight: '700',
  },

  // Food Detail Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    padding: SPACING.xl,
    maxHeight: '85%',
  },
  modalHeroEmoji: {
    fontSize: 64,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  portionSliderContainer: {
    marginVertical: SPACING.md,
    backgroundColor: COLORS.cardMuted,
    padding: SPACING.base,
    borderRadius: RADIUS.lg,
  },
  portionLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  portionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  portionValue: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
  },
  portionButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 8,
  },
  portionBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  portionBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  portionBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  portionBtnTextActive: {
    color: COLORS.textWhite,
  },
});
