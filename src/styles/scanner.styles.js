import { StyleSheet, Dimensions } from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOWS } from './theme';

const { width } = Dimensions.get('window');
const SCAN_FRAME_SIZE = Math.min(width * 0.72, 280);

export const scannerStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  camera: {
    flex: 1,
  },
  overlayContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },

  // Top Bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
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

  // Center Reticle & Viewfinder
  centerReticleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanFrame: {
    width: SCAN_FRAME_SIZE,
    height: SCAN_FRAME_SIZE,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Corner Brackets
  cornerBracket: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderColor: '#10B981', // Emerald green viewfinder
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
    marginTop: 20,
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
    paddingBottom: 40,
    paddingHorizontal: SPACING.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    paddingTop: 16,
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
    backgroundColor: COLORS.cardAlt,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginVertical: SPACING.sm,
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderWidth: 1,
    borderColor: '#D4E6F1',
  },
  totalSummaryCol: {
    alignItems: 'center',
  },
  totalSummaryLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginBottom: 2,
  },
  totalSummaryVal: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },

  // Meal Type Selector in Sheet
  mealSelectorRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: SPACING.sm,
  },
  mealSelectBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.cardMuted,
    alignItems: 'center',
  },
  mealSelectBtnActive: {
    backgroundColor: COLORS.primary,
  },
  mealSelectBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  mealSelectBtnTextActive: {
    color: COLORS.textWhite,
  },

  // Sheet action buttons
  sheetActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: SPACING.md,
  },
  sheetCancelBtn: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.cardMuted,
    alignItems: 'center',
  },
  sheetCancelBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  sheetSaveBtn: {
    flex: 2,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },
  sheetSaveBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textWhite,
  },

  // Clinical Allergy & Condition Warning Banner
  warningBox: {
    backgroundColor: COLORS.warningBg,
    borderWidth: 1,
    borderColor: COLORS.accent,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  warningBoxCritical: {
    backgroundColor: COLORS.dangerLight,
    borderColor: COLORS.danger,
  },
  warningTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#92400E',
    marginBottom: 4,
  },
  warningTitleCritical: {
    color: '#B91C1C',
  },
  warningLine: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
    marginTop: 2,
  },
});
