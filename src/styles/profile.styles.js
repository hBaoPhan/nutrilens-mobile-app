import { StyleSheet } from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOWS, TYPOGRAPHY } from './theme';

export const profileStyles = StyleSheet.create({
  scrollContentWithFabClearance: {
    paddingBottom: 128,
  },

  // Profile Header Card
  profileHeaderCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    padding: SPACING.base,
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  profileHeaderGuest: {
    alignItems: 'center',
    padding: SPACING.lg,
  },
  profileIdentityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarContainer: {
    width: 58,
    height: 58,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.surfaceInverse,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.textInverse,
  },
  profileIdentityCol: {
    flex: 1,
    minWidth: 0,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  profileEmail: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  headerStreakWrap: {
    marginTop: SPACING.sm,
    alignSelf: 'flex-start',
  },
  healthSummaryBanner: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.warningBg,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    width: '100%',
  },
  healthSummaryText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.warning,
  },

  // Settings & Theme Mode Row (Block 4)
  themeToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 2,
  },
  settingsDivider: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginVertical: SPACING.md,
  },
  themeToggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  themeToggleLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  themeToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  themeToggleBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.text,
  },

  // Auth Switcher Tabs
  authSwitcher: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardMuted,
    borderRadius: RADIUS.lg,
    padding: 4,
    marginBottom: SPACING.md,
  },
  authTab: {
    flex: 1,
    minHeight: 42,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.md,
  },
  authTabActive: {
    backgroundColor: COLORS.surfaceInverse,
  },
  authTabText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  authTabTextActive: {
    color: COLORS.textInverse,
  },

  // Form Card
  formCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    padding: SPACING.base,
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: SPACING.md,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  formTitleInline: {
    flex: 1,
    minWidth: 0,
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },
  goalBadgePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.successBg,
    flexShrink: 0,
  },
  goalTagText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.success,
  },
  formSubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginBottom: SPACING.md,
    lineHeight: 20,
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 10,
  },
  rowInputHalf: {
    flex: 1,
  },
  errorBanner: {
    backgroundColor: COLORS.dangerLight,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 9,
    marginBottom: SPACING.md,
  },
  errorBannerText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.danger,
  },

  // Choice Pills (Gender, Activity, Goal)
  choiceRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 4,
  },
  choicePill: {
    flex: 1,
    minHeight: 40,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.cardMuted,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  choicePillActive: {
    backgroundColor: COLORS.surfaceInverse,
    borderColor: COLORS.surfaceInverse,
  },
  choicePillText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  choicePillTextActive: {
    color: COLORS.textInverse,
  },

  // Fast 1-Tap Quick Edit Biometrics CTA & Actions
  quickEditBtn: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.surfaceInverse,
    minHeight: 46,
    borderRadius: RADIUS.lg,
    paddingVertical: 11,
    paddingHorizontal: SPACING.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
  },
  quickEditBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textInverse,
  },
  quickEditActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: SPACING.sm,
  },
  readonlyMetricField: {
    minHeight: 46,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.border,
    backgroundColor: COLORS.cardMuted,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  readonlyMetricValue: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.primary,
    ...TYPOGRAPHY.tabularNums,
  },

  // Clinical Health Summary (Collapsed Read View)
  healthSummarySection: {
    gap: 10,
  },
  healthSummaryGroup: {
    backgroundColor: COLORS.cardMuted,
    borderRadius: RADIUS.lg,
    paddingVertical: 11,
    paddingHorizontal: SPACING.md,
  },
  healthSummaryGroupLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 6,
  },
  healthSummaryEmptyText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  summaryTagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  summaryTagPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  summaryTagText: {
    fontSize: 12,
    fontWeight: '800',
  },

  // Clinical Health & Allergy Toggle Chips
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  healthChip: {
    minHeight: 40,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
  },
  healthChipActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  allergyChipActive: {
    backgroundColor: COLORS.dangerLight,
    borderColor: COLORS.danger,
  },
  healthChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  healthChipTextActive: {
    color: COLORS.primary,
    fontWeight: '800',
  },
  allergyChipTextActive: {
    color: COLORS.danger,
    fontWeight: '800',
  },

  // Action Buttons
  saveBtn: {
    backgroundColor: COLORS.success,
    minHeight: 46,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
  },
  saveBtnText: {
    color: COLORS.textWhite,
    fontSize: 15,
    fontWeight: '800',
  },
  logoutBtn: {
    backgroundColor: COLORS.dangerLight,
    minHeight: 46,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutBtnText: {
    color: COLORS.danger,
    fontSize: 15,
    fontWeight: '800',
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
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.modal,
  },
  modalTitle: {
    fontSize: 18,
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
    minHeight: 44,
    paddingVertical: 12,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.cardMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  modalConfirmBtn: {
    flex: 2,
    minHeight: 44,
    paddingVertical: 12,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceInverse,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textInverse,
  },

  // Nutrition Targets Summary Grid (Explicit 2x2 Rows) & Account Quick Actions
  targetsRowsWrap: {
    gap: 10,
    marginBottom: SPACING.md,
  },
  targetsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  targetMetricBox: {
    flex: 1,
    minWidth: 0,
    backgroundColor: COLORS.cardMuted,
    borderRadius: RADIUS.lg,
    paddingVertical: 12,
    paddingHorizontal: SPACING.md,
  },
  targetMetricLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  targetMetricValue: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.text,
    ...TYPOGRAPHY.tabularNums,
  },
  targetMetricValueCompact: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
    ...TYPOGRAPHY.tabularNums,
  },
  targetMacroRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  targetMacroPill: {
    flex: 1,
    minWidth: 0,
    borderRadius: RADIUS.lg,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  targetMacroLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 2,
  },
  targetMacroValue: {
    fontSize: 15,
    fontWeight: '900',
    ...TYPOGRAPHY.tabularNums,
  },
  accountActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: SPACING.md,
    width: '100%',
  },
  accountActionBtn: {
    flex: 1,
    minHeight: 42,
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
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },

  // Google OAuth Sign-In Divider & Button
  socialDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: SPACING.md,
  },
  socialDividerLine: {
    flex: 1,
    height: 1,
  },
  socialDividerText: {
    fontSize: 12,
    fontWeight: '600',
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    minHeight: 46,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    paddingVertical: 11,
    paddingHorizontal: SPACING.md,
  },
  googleIconBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  googleIconGlyph: {
    fontSize: 14,
    fontWeight: '900',
    color: '#EA4335',
  },
  googleBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },

  // Email OTP Verification Step (Brevo)
  otpBanner: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    gap: 4,
  },
  otpBannerTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  otpBannerSubtitle: {
    fontSize: 12,
    lineHeight: 18,
  },
  otpInput: {
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 8,
    ...TYPOGRAPHY.tabularNums,
  },
  otpActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
    gap: 10,
  },
  otpLinkBtn: {
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  otpLinkText: {
    fontSize: 13,
    fontWeight: '700',
  },
  allergySeveritySection: {
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    gap: 8,
  },
  allergySeverityHint: {
    fontSize: 11,
    fontWeight: '600',
  },
  allergySeverityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  allergySeverityName: {
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
  allergySeverityToggle: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  allergySeverityToggleText: {
    fontSize: 11,
    fontWeight: '800',
  },
});
