import { StyleSheet, Dimensions } from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOWS, TYPOGRAPHY } from './theme';

const { width } = Dimensions.get('window');
const SCAN_FRAME_SIZE = Math.min(width * 0.72, 280);

export const scannerStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  camera: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  flashOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
    zIndex: 1,
  },
  overlayContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    justifyContent: 'space-between',
    zIndex: 3,
  },

  // Top Bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  topBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  statusText: {
    color: COLORS.textWhite,
    fontSize: 12,
    fontWeight: '700',
  },

  // Center Reticle & Viewfinder (explicit full-screen absolute layer anchored to exact 50%/50% camera center)
  centerReticleContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  arTelemetrySlot: {
    position: 'absolute',
    left: SPACING.md,
    right: SPACING.md,
    bottom: '50%',
    alignItems: 'center',
  },
  guidanceSlot: {
    position: 'absolute',
    left: SPACING.md,
    right: SPACING.md,
    top: '50%',
    alignItems: 'center',
  },
  scanFrame: {
    width: SCAN_FRAME_SIZE,
    height: SCAN_FRAME_SIZE,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Corner Brackets (Culinary Precision Orange when locked)
  cornerBracket: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: COLORS.primary,
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 6,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 6,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 6,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 6,
  },

  crosshair: {
    fontSize: 32,
    color: 'rgba(255, 255, 255, 0.4)',
    fontWeight: '300',
  },

  guidancePill: {
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: SPACING.base,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    alignSelf: 'center',
  },
  guidanceText: {
    color: COLORS.textWhite,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },

  // Bottom Shutter Controls
  bottomControls: {
    paddingHorizontal: SPACING.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    paddingTop: 16,
    paddingBottom: 24,
  },
  shutterOuterRing: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInnerBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInnerBtnDisabled: {
    opacity: 0.55,
  },
  sideActionBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideActionBtnDisabled: {
    opacity: 0.45,
  },

  // Slide-up Result Sheet
  sheetContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: COLORS.card,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.base,
    paddingBottom: 36,
    maxHeight: '80%',
    ...SHADOWS.modal,
  },
  sheetDragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginBottom: SPACING.sm,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  sheetHeaderTitleCol: {
    flex: 1,
  },
  sheetTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
    lineHeight: 25,
  },
  sheetSubHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 10,
  },
  sheetMetaBadgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  foodTypeBadge: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  foodTypeBadgeText: {
    color: '#0369A1',
    fontSize: 12,
    fontWeight: '700',
  },
  confidenceBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  confidenceText: {
    color: '#065F46',
    fontSize: 12,
    fontWeight: '700',
  },
  sheetScrollArea: {
    maxHeight: 350,
  },
  groupedListContainer: {
    gap: 8,
  },

  // Component breakdown row in result sheet (full-width vertical stacked badges)
  compItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.cardMuted,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    gap: 10,
  },
  compLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  compInfoCol: {
    flex: 1,
    minWidth: 0,
  },
  compNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  compCountPill: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  compCountPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  compEmoji: {
    fontSize: 26,
  },
  compTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    flexShrink: 1,
  },
  compSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 3,
    lineHeight: 17,
  },
  compKcalText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    flexShrink: 0,
  },

  // Total summary banner in sheet
  totalSummaryBanner: {
    backgroundColor: COLORS.cardMuted,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginVertical: SPACING.sm,
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  totalSummaryCol: {
    alignItems: 'center',
  },
  totalSummaryLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 3,
  },
  totalSummaryVal: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.text,
    ...TYPOGRAPHY.tabularNums,
  },

  // Meal Type Selector in Sheet
  mealSelectorRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: SPACING.sm,
  },
  mealSelectBtn: {
    flex: 1,
    minHeight: 40,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.cardMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealSelectBtnActive: {
    backgroundColor: COLORS.surfaceInverse,
  },
  mealSelectBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textMuted,
    ...TYPOGRAPHY.tabularNums,
  },
  mealSelectBtnTextActive: {
    color: COLORS.textInverse,
  },

  // Sheet action buttons
  sheetActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: SPACING.md,
  },
  sheetCancelBtn: {
    flex: 1,
    minHeight: 46,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.cardMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetCancelBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textSecondary,
  },
  sheetSaveBtn: {
    flex: 2,
    minHeight: 46,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetSaveBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textWhite,
  },

  // Permission & Loading States
  loadingContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  permissionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  permissionSubtitle: {
    color: '#94A3B8',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  permissionBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  permissionBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  permissionBackBtn: {
    marginTop: 16,
  },
  permissionBackText: {
    color: '#94A3B8',
  },

  // Top Bar AR Toggle Pill
  topCenterGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  arTogglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  arTogglePillActive: {
    backgroundColor: 'rgba(2, 132, 199, 0.88)',
    borderColor: '#7DD3FC',
  },
  arToggleText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
  },

  // Live AR Telemetry Chips above Reticle
  arTelemetryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  arTelemetryChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(17, 21, 19, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  arTelemetryChipLidar: {
    backgroundColor: 'rgba(2, 132, 199, 0.86)',
    borderColor: '#7DD3FC',
  },
  arTelemetryChipGood: {
    backgroundColor: 'rgba(21, 128, 61, 0.86)',
    borderColor: '#86EFAC',
  },
  arTelemetryChipWarn: {
    backgroundColor: 'rgba(217, 119, 6, 0.86)',
    borderColor: '#FDE68A',
  },
  arTelemetryChipText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    ...TYPOGRAPHY.tabularNums,
  },
  cornerBracketScanning: {
    borderColor: '#F59E0B',
  },

  // AR Measurement Source Badges in Result Sheet
  arSourceBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  arSourceBadgeLidar: {
    backgroundColor: COLORS.waterBg,
  },
  arSourceBadgeDepthAi: {
    backgroundColor: '#EDE9FE',
  },
  arSourceBadgePlane: {
    backgroundColor: '#FEF3C7',
  },
  arSourceBadge2d: {
    backgroundColor: COLORS.cardMuted,
  },
  arSourceBadgeTextLidar: {
    color: COLORS.waterDark,
    fontSize: 12,
    fontWeight: '800',
  },
  arSourceBadgeTextDepthAi: {
    color: '#6D28D9',
    fontSize: 12,
    fontWeight: '700',
  },
  arSourceBadgeTextPlane: {
    color: '#92400E',
    fontSize: 12,
    fontWeight: '700',
  },
  arSourceBadgeText2d: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '700',
  },
  compArMeta: {
    fontSize: 11,
    color: '#0F766E',
    fontWeight: '600',
    marginTop: 2,
  },
  aiVisionBadge: {
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  aiVisionBadgeText: {
    color: '#7E22CE',
    fontSize: 12,
    fontWeight: '700',
  },
  deepAiRescanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#F5F3FF',
    borderWidth: 1,
    borderColor: '#C4B5FD',
    borderRadius: RADIUS.lg,
    paddingVertical: 10,
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.sm,
  },
  deepAiRescanBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6D28D9',
  },

  // Clinical Allergy & Condition Warning Banner
  warningBox: {
    backgroundColor: COLORS.warningBg,
    borderWidth: 1,
    borderColor: COLORS.accent,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    gap: 8,
  },
  warningBoxCritical: {
    backgroundColor: COLORS.dangerLight,
    borderColor: COLORS.danger,
  },
  warningHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  warningTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#92400E',
  },
  warningTitleCritical: {
    color: '#B91C1C',
  },
  warningAlertCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderRadius: RADIUS.md,
    padding: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(180, 83, 9, 0.16)',
  },
  warningAlertCardCritical: {
    borderColor: 'rgba(185, 28, 28, 0.28)',
  },
  warningAlertCardDismissed: {
    opacity: 0.65,
    borderColor: 'rgba(22, 163, 74, 0.35)',
    backgroundColor: 'rgba(236, 253, 245, 0.85)',
  },
  warningAlertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    flexWrap: 'wrap',
  },
  warningAlertTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.text,
    flexShrink: 1,
  },
  warningPresenceChip: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    backgroundColor: '#FEE2E2',
  },
  warningPresenceChipHidden: {
    backgroundColor: '#FFEDD5',
  },
  warningPresenceChipMay: {
    backgroundColor: '#FEF3C7',
  },
  warningPresenceChipDone: {
    backgroundColor: '#DCFCE7',
  },
  warningPresenceText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#991B1B',
  },
  warningPresenceTextMay: {
    color: '#92400E',
  },
  warningPresenceTextDone: {
    color: '#166534',
  },
  warningLine: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  warningMetricText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400E',
    ...TYPOGRAPHY.tabularNums,
  },
  warningRemoveToggleBtn: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#D97706',
    backgroundColor: '#FFFBEB',
  },
  warningRemoveToggleBtnActive: {
    borderColor: '#16A34A',
    backgroundColor: '#DCFCE7',
  },
  warningRemoveToggleText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  warningRemoveToggleTextActive: {
    color: '#166534',
  },
  sheetSaveBtnDanger: {
    backgroundColor: COLORS.danger,
  },
});
