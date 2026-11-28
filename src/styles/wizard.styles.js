import { StyleSheet } from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOWS } from './theme';

export const wizardStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.overlayDark,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.base,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '90%',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    padding: SPACING.lg,
    ...SHADOWS.modal,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: SPACING.sm,
  },
  stepPill: {
    flex: 1,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  stepPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.cardMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    backgroundColor: COLORS.cardMuted,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
    marginBottom: SPACING.base,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
  },
  stepTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 4,
  },
  stepSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: SPACING.lg,
    lineHeight: 18,
  },

  // Gender Cards
  genderRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: SPACING.lg,
  },
  genderCard: {
    flex: 1,
    backgroundColor: COLORS.cardMuted,
    borderRadius: RADIUS.xl,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  genderCardActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  genderEmoji: {
    fontSize: 38,
    marginBottom: 6,
  },
  genderLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  genderLabelActive: {
    color: COLORS.primaryDark,
  },

  // Stepper Box (Age / Height / Weight)
  stepperBox: {
    backgroundColor: COLORS.cardMuted,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  stepperBigValue: {
    fontSize: 40,
    fontWeight: '900',
    color: COLORS.primaryDark,
  },
  stepperUnit: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: SPACING.md,
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepperBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  stepperBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  quickPresetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: SPACING.base,
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  presetChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  presetChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  presetChipTextActive: {
    color: COLORS.textWhite,
  },
  bmiPreviewPill: {
    backgroundColor: COLORS.cardAlt,
    borderRadius: RADIUS.lg,
    paddingVertical: 8,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  bmiPreviewText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },

  // Step 4: Goal Cards & Activity Pills
  goalCard: {
    backgroundColor: COLORS.cardMuted,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: 8,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  goalCardActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  goalCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  goalCardSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  activityRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
    marginBottom: SPACING.base,
  },
  activityPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.cardMuted,
    alignItems: 'center',
  },
  activityPillActive: {
    backgroundColor: COLORS.primary,
  },
  activityTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  activityTitleActive: {
    color: COLORS.textWhite,
  },
  activitySub: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  activitySubActive: {
    color: COLORS.primaryLight,
  },

  // Step 5: Celebration Summary
  celebBanner: {
    backgroundColor: '#FFF7ED',
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  celebEmoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  celebTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  celebSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  metricsGridRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  metricBox: {
    flex: 1,
    backgroundColor: COLORS.cardMuted,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  metricVal: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
  },
  macroSummaryCard: {
    backgroundColor: COLORS.cardAlt,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.base,
  },
  macroSummaryTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  macroPillsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  macroPill: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    paddingVertical: 8,
    alignItems: 'center',
  },
  macroPillText: {
    fontSize: 11,
    fontWeight: '800',
  },

  // Navigation Footer
  navRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: SPACING.sm,
  },
  backBtn: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.cardMuted,
    alignItems: 'center',
  },
  backBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  nextBtn: {
    flex: 2,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },
  nextBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textWhite,
  },
});
