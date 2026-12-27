import { StyleSheet } from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOWS, TYPOGRAPHY } from './theme';

export const diaryStyles = StyleSheet.create({
  // Top Bar with Calendar Trigger
  diaryTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xs,
  },
  diaryTopTitle: {
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.3,
    color: COLORS.text,
  },
  calendarTriggerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.card,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  calendarTriggerText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    ...TYPOGRAPHY.tabularNums,
  },

  // Date Strip
  dateStripContainer: {
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  dateStripContent: {
    paddingHorizontal: SPACING.base,
    gap: 8,
  },
  dateItem: {
    width: 54,
    height: 68,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dateItemSelected: {
    backgroundColor: COLORS.surfaceInverse,
    borderColor: COLORS.surfaceInverse,
  },
  dateItemDayName: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
  },
  dateItemDayNameSelected: {
    color: COLORS.textInverseMuted,
  },
  dateItemDayNumber: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 2,
    ...TYPOGRAPHY.tabularNums,
  },
  dateItemDayNumberSelected: {
    color: COLORS.textInverse,
  },
  todayIndicator: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
    marginTop: 4,
  },

  // Segmented Meal Filter Tabs
  filterContainer: {
    flexDirection: 'row',
    marginHorizontal: SPACING.base,
    padding: 4,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.cardMuted,
    gap: 4,
    marginBottom: SPACING.md,
  },
  filterTab: {
    flex: 1,
    minHeight: 38,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterTabActive: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  filterTabTextActive: {
    color: COLORS.text,
    fontWeight: '800',
  },

  // Meal Log Card (With Fixed Top Identity Ribbon)
  mealCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.base,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderTopWidth: 3,
  },
  mealHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  mealHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mealHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  mealTypeBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  mealTypeBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textWhite,
  },
  mealTimeText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
    ...TYPOGRAPHY.tabularNums,
  },
  mealDeleteBtn: {
    padding: 4,
  },

  // Dish items in log
  dishRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
    gap: 10,
  },
  dishInfo: {
    flex: 1,
    minWidth: 0,
  },
  dishTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  dishMetrics: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
    ...TYPOGRAPHY.tabularNums,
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
    flexWrap: 'wrap',
    gap: 8,
  },
  cardKcalTotal: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.text,
    ...TYPOGRAPHY.tabularNums,
  },
  macroPillsRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  macroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  macroPillLarge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  macroPillText: {
    fontSize: 12,
    fontWeight: '800',
    ...TYPOGRAPHY.tabularNums,
  },

  // Burn Exercise Footer
  exerciseFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: SPACING.sm,
    backgroundColor: COLORS.successBg,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
  },
  exerciseFooterSpaced: {
    marginVertical: SPACING.base,
  },
  exerciseText: {
    fontSize: 12,
    color: COLORS.success,
    fontWeight: '700',
    flex: 1,
    ...TYPOGRAPHY.tabularNums,
  },

  // Empty State (Vector Badge)
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    padding: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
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
  emptyActionBtn: {
    backgroundColor: COLORS.primary,
    minHeight: 46,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emptyActionBtnText: {
    color: COLORS.textWhite,
    fontSize: 15,
    fontWeight: '800',
  },

  // Modals (Food Detail & Meal Edit)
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
    maxHeight: '88%',
    borderTopWidth: 1,
    borderColor: COLORS.border,
  },
  modalHeroBadgeWrap: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: SPACING.base,
    ...TYPOGRAPHY.tabularNums,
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
    ...TYPOGRAPHY.tabularNums,
  },
  portionButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 6,
  },
  portionBtn: {
    flex: 1,
    minHeight: 40,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  portionBtnActive: {
    backgroundColor: COLORS.surfaceInverse,
    borderColor: COLORS.surfaceInverse,
  },
  portionBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textSecondary,
    ...TYPOGRAPHY.tabularNums,
  },
  portionBtnTextActive: {
    color: COLORS.textInverse,
  },

  // Full-Month Calendar Date Picker Modal
  calendarBackdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  calendarCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.modal,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  calendarTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },
  calendarNavBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.cardMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarWeekRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  calendarWeekText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarCell: {
    width: '14.285%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.md,
  },
  calendarCellToday: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  calendarCellSelected: {
    backgroundColor: COLORS.surfaceInverse,
  },
  calendarCellText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    ...TYPOGRAPHY.tabularNums,
  },
  calendarCellTextSelected: {
    color: COLORS.textInverse,
  },
  calendarGoalDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 2,
  },
  calendarLegendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
  },
  calendarLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  calendarLegendText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  calendarFooterRow: {
    flexDirection: 'row',
    gap: 10,
  },
  calendarSecondaryBtn: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 10,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.cardMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarSecondaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  calendarPrimaryBtn: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 10,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceInverse,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarPrimaryBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textInverse,
  },

  // Edit Meal Log Modal
  editMealTypeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    marginBottom: 4,
  },
  editActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: SPACING.sm,
  },
  editDeleteBtn: {
    flex: 1,
    minHeight: 46,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.dangerLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editDeleteBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.danger,
  },
  editSaveBtn: {
    flex: 2,
    minHeight: 46,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editSaveBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textWhite,
  },
  editCancelBtn: {
    marginTop: SPACING.sm,
    paddingVertical: 10,
    alignItems: 'center',
  },
  editCancelBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
});
