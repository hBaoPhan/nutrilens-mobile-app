import { StyleSheet } from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOWS, TYPOGRAPHY } from './theme';

export const authStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardWrap: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  innerShell: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },

  // Brand Hero
  brandHeader: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  brandEmblem: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.xxl,
    backgroundColor: COLORS.surfaceInverse,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  brandTitle: {
    fontSize: 25,
    fontWeight: '900',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  brandSubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 20,
    paddingHorizontal: SPACING.md,
  },

  // Segmented Auth Switcher
  switcherWrap: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardMuted,
    borderRadius: RADIUS.xl,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  switcherTab: {
    flex: 1,
    minHeight: 44,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switcherTabActive: {
    backgroundColor: COLORS.surfaceInverse,
  },
  switcherTabText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textMuted,
  },
  switcherTabTextActive: {
    color: COLORS.textInverse,
  },

  // Main Auth Surface Card
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  cardHeading: {
    fontSize: 19,
    fontWeight: '900',
    color: COLORS.text,
    marginBottom: 4,
  },
  cardSubheading: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 19,
    marginBottom: SPACING.md,
  },

  // Alerts
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerLight,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.danger,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.danger,
    lineHeight: 18,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.successBg,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    marginBottom: SPACING.md,
  },
  infoBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.success,
    lineHeight: 18,
  },

  // Icon-Enhanced Input Fields
  fieldGroup: {
    marginBottom: SPACING.md,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  inputShell: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.cardMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    gap: 10,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    paddingVertical: 10,
  },
  eyeBtn: {
    padding: 4,
  },
  fieldHint: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 5,
    lineHeight: 17,
  },

  // Primary CTA Button
  primaryBtn: {
    minHeight: 50,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: SPACING.xs,
  },
  primaryBtnDisabled: {
    opacity: 0.55,
  },
  primaryBtnText: {
    color: COLORS.textWhite,
    fontSize: 15,
    fontWeight: '800',
  },

  // Divider
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: SPACING.base,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.borderLight,
  },
  dividerText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textLight,
  },

  // Google Sign-In Button
  googleBtn: {
    minHeight: 50,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  googleBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },

  // OTP Verification Step
  otpBackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    marginBottom: SPACING.md,
    paddingVertical: 4,
  },
  otpBackText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  otpHeroWrap: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  otpIconCircle: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  otpEmailHighlight: {
    fontWeight: '800',
    color: COLORS.text,
  },
  otpBoxesWrap: {
    position: 'relative',
    marginVertical: SPACING.md,
  },
  otpBoxesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  otpBox: {
    flex: 1,
    height: 54,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.cardMuted,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBoxActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  otpBoxFilled: {
    borderColor: COLORS.surfaceInverse,
  },
  otpDigitText: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.text,
    ...TYPOGRAPHY.tabularNums,
  },
  otpHiddenInput: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.01,
    color: 'transparent',
  },
  otpMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: SPACING.md,
  },
  otpExpiryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  otpExpiryText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    ...TYPOGRAPHY.tabularNums,
  },
  otpResendBtn: {
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  otpResendText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primary,
    ...TYPOGRAPHY.tabularNums,
  },
  otpResendTextDisabled: {
    color: COLORS.textLight,
  },

  // Subtle Theme Switch Footer
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.lg,
  },
  footerThemeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  footerThemeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
});
