import { StyleSheet } from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOWS } from './theme';

export const chatbotStyles = StyleSheet.create({
  // Floating FAB anchored bottom-right above BottomNavBar
  fabWrapper: {
    position: 'absolute',
    right: 16,
    bottom: 86,
    zIndex: 20,
  },
  fabRing: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: '#1D2320',
    borderWidth: 1.5,
    borderColor: '#34D399',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.modal,
  },
  fabInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabOnlineDot: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#34D399',
    borderWidth: 2,
    borderColor: '#1D2320',
  },

  // Slide-up Drawer Modal
  drawerBackdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  drawerPanel: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    height: '84%',
    overflow: 'hidden',
    borderTopWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.modal,
  },
  drawerHeader: {
    backgroundColor: '#1D2320',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  drawerHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  drawerAvatar: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#2A342F',
    borderWidth: 1,
    borderColor: '#3A4740',
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerTitleCol: {
    flex: 1,
    minWidth: 0,
  },
  drawerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#F7F8F6',
  },
  drawerStatus: {
    fontSize: 12,
    color: '#86EFAC',
    fontWeight: '600',
    marginTop: 2,
  },
  drawerHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerIconBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Summary Banner & Load More
  summaryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.chatbotSurface,
    paddingHorizontal: SPACING.base,
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  summaryBannerText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.success,
    textAlign: 'center',
  },
  loadMoreBtn: {
    alignSelf: 'center',
    backgroundColor: COLORS.cardMuted,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  loadMoreText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },

  // Messages Feed
  messagesContainer: {
    padding: SPACING.base,
    paddingBottom: SPACING.lg,
  },
  bubbleRowUser: {
    alignItems: 'flex-end',
    marginBottom: SPACING.md,
  },
  bubbleRowAssistant: {
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  bubbleUser: {
    maxWidth: '84%',
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    borderBottomRightRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  bubbleAssistant: {
    maxWidth: '88%',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  bubbleTextUser: {
    fontSize: 15,
    color: COLORS.textWhite,
    lineHeight: 22,
  },
  bubbleTextAssistant: {
    fontSize: 15,
    color: COLORS.text,
    lineHeight: 22,
  },
  bubbleMeta: {
    fontSize: 11,
    color: COLORS.textLight,
    marginTop: 4,
  },

  // Auto-sized Scrollable Quick Prompt Chips
  quickPromptsBar: {
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  quickPromptsContent: {
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    gap: 8,
  },
  quickPromptChip: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexShrink: 0,
  },
  quickPromptText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },

  // Input Bar
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  textInput: {
    flex: 1,
    backgroundColor: COLORS.cardMuted,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.base,
    paddingVertical: 10,
    fontSize: 15,
    lineHeight: 21,
    color: COLORS.text,
    maxHeight: 96,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.45,
  },
});
