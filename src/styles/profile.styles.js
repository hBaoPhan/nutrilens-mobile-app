import { StyleSheet } from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOWS } from './theme';

export const profileStyles = StyleSheet.create({
  // Profile Header Card
  profileHeaderCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.base,
    ...SHADOWS.card,
  },
  avatarContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  avatarEmoji: {
    fontSize: 36,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 2,
  },
  profileEmail: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 8,
    textAlign: 'center',
  },
  roleBadge: {
    backgroundColor: COLORS.cardMuted,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  healthSummaryBanner: {
    marginTop: SPACING.sm,
    backgroundColor: COLORS.warningBg,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    width: '100%',
  },
  healthSummaryText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400E',
    textAlign: 'center',
  },

  // Wizard Launch Banner
  wizardLaunchBtn: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryLight,
    borderRadius: RADIUS.lg,
    paddingVertical: 10,
    paddingHorizontal: SPACING.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
  },
  wizardLaunchText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },

  // Auth Switcher Tabs
  authSwitcher: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardMuted,
    borderRadius: RADIUS.lg,
    padding: 4,
    marginBottom: SPACING.base,
  },
  authTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: RADIUS.md,
  },
  authTabActive: {
    backgroundColor: COLORS.primary,
  },
  authTabText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  authTabTextActive: {
    color: COLORS.textWhite,
  },

  // Form Card
  formCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.base,
    ...SHADOWS.card,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  formSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: SPACING.md,
    lineHeight: 17,
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 12,
  },
  rowInputHalf: {
    flex: 1,
  },
  errorBanner: {
    backgroundColor: COLORS.dangerLight,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    marginBottom: SPACING.md,
  },
  errorBannerText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#B91C1C',
  },

  // Choice Pills (Gender, Activity, Goal)
  choiceRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 4,
  },
  choicePill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.cardMuted,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  choicePillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  choicePillText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  choicePillTextActive: {
    color: COLORS.textWhite,
  },

  // Clinical Health & Allergy Toggle Chips
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  healthChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  healthChipActive: {
    backgroundColor: '#FEF3C7',
    borderColor: COLORS.accent,
  },
  allergyChipActive: {
    backgroundColor: COLORS.dangerLight,
    borderColor: COLORS.danger,
  },
  healthChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  healthChipTextActive: {
    color: '#92400E',
    fontWeight: '700',
  },
  allergyChipTextActive: {
    color: '#B91C1C',
    fontWeight: '700',
  },

  // Network Settings Card
  networkCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.base,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  networkHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.sm,
  },
  networkTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  networkSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: SPACING.md,
    lineHeight: 17,
  },
  networkUrlPreview: {
    backgroundColor: COLORS.cardAlt,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    marginBottom: SPACING.md,
  },
  networkUrlText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  networkActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: SPACING.xs,
  },
  pingBtn: {
    flex: 1,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pingBtnText: {
    color: COLORS.primaryDark,
    fontSize: 13,
    fontWeight: '700',
  },
  networkSaveBtn: {
    flex: 1,
    backgroundColor: COLORS.textSecondary,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pingStatusBox: {
    marginTop: SPACING.md,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
  },
  pingStatusOk: {
    backgroundColor: COLORS.successBg,
  },
  pingStatusFail: {
    backgroundColor: COLORS.dangerLight,
  },
  pingStatusTextOk: {
    fontSize: 12,
    fontWeight: '700',
    color: '#065F46',
  },
  pingStatusTextFail: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B91C1C',
  },

  // Action Buttons
  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
  },
  saveBtnText: {
    color: COLORS.textWhite,
    fontSize: 15,
    fontWeight: '700',
  },
  logoutBtn: {
    backgroundColor: COLORS.dangerLight,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.base,
  },
  logoutBtnText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '700',
  },

  // Account & Password Modals
  modalBackdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    padding: SPACING.lg,
    ...SHADOWS.modal,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  modalActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: SPACING.sm,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.cardMuted,
    alignItems: 'center',
  },
  modalCancelBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  modalConfirmBtn: {
    flex: 2,
    paddingVertical: 12,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },
  modalConfirmBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textWhite,
  },

  // Nutrition Targets Summary Grid & Account Quick Actions
  headerStreakWrap: {
    marginTop: SPACING.sm,
  },
  targetsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SPACING.sm,
  },
  targetMetricBox: {
    width: '48%',
    backgroundColor: COLORS.cardMuted,
    borderRadius: RADIUS.lg,
    paddingVertical: 10,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
  },
  targetMetricLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: 2,
  },
  targetMetricValue: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  targetMacroRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  targetMacroPill: {
    flex: 1,
    borderRadius: RADIUS.md,
    paddingVertical: 8,
    alignItems: 'center',
  },
  targetMacroText: {
    fontSize: 11,
    fontWeight: '800',
  },
  accountActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: SPACING.md,
    width: '100%',
  },
  accountActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.cardMuted,
    borderRadius: RADIUS.lg,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  accountActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
});
