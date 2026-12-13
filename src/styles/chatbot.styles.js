import { StyleSheet } from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOWS } from './theme';

export const chatbotStyles = StyleSheet.create({
  // Floating FAB anchored bottom-right above BottomNavBar
  fabWrapper: {
    position: 'absolute',
    right: 16,
    bottom: 84,
    zIndex: 20,
  },
  fabRing: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.elevated,
  },
  fabInner: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.chatbotPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabOnlineDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.chatbotOnline,
    borderWidth: 2,
    borderColor: COLORS.card,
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
    ...SHADOWS.modal,
  },
  drawerHeader: {
    backgroundColor: COLORS.chatbotPrimary,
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
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.2)',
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
    color: COLORS.textWhite,
  },
  drawerStatus: {
    fontSize: 12,
    color: COLORS.primaryLight,
    marginTop: 2,
  },
  drawerHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerIconBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Summary Banner & Load More
  summaryBanner: {
    backgroundColor: COLORS.chatbotSurface,
    paddingHorizontal: SPACING.base,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.primaryLight,
  },
  summaryBannerText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primaryDark,
    textAlign: 'center',
  },
  loadMoreBtn: {
    alignSelf: 'center',
    backgroundColor: COLORS.cardMuted,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.md,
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
    backgroundColor: COLORS.chatbotPrimary,
    borderRadius: RADIUS.xl,
    borderBottomRightRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  bubbleAssistant: {
    maxWidth: '88%',
    backgroundColor: COLORS.cardMuted,
    borderRadius: RADIUS.xl,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 11,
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

  // Auto-sized Scrollable Quick Prompt Chips (Unity 7094efb)
  quickPromptsBar: {
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    backgroundColor: COLORS.background,
  },
  quickPromptsContent: {
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    gap: 8,
  },
  quickPromptChip: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.primaryLight,
    borderRadius: RADIUS.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexShrink: 0,
  },
  quickPromptText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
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
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.chatbotPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.5,
  },
});
