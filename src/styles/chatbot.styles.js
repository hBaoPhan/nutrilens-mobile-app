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
  drawerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textWhite,
  },
  drawerStatus: {
    fontSize: 11,
    color: COLORS.primaryLight,
    marginTop: 1,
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
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primaryDark,
    textAlign: 'center',
  },
  loadMoreBtn: {
    alignSelf: 'center',
    backgroundColor: COLORS.cardMuted,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.md,
  },
  loadMoreText: {
    fontSize: 12,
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
    maxWidth: '82%',
    backgroundColor: COLORS.chatbotPrimary,
    borderRadius: RADIUS.xl,
    borderBottomRightRadius: 4,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
  },
  bubbleAssistant: {
    maxWidth: '86%',
    backgroundColor: COLORS.cardMuted,
    borderRadius: RADIUS.xl,
    borderBottomLeftRadius: 4,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
  },
  bubbleTextUser: {
    fontSize: 14,
    color: COLORS.textWhite,
    lineHeight: 20,
  },
  bubbleTextAssistant: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
  },
  bubbleMeta: {
    fontSize: 10,
    color: COLORS.textLight,
    marginTop: 4,
  },

  // Quick Prompt Chips
  quickPromptsBar: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    backgroundColor: COLORS.background,
  },
  quickPromptChip: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.primaryLight,
    borderRadius: RADIUS.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  quickPromptText: {
    fontSize: 11,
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
    fontSize: 14,
    color: COLORS.text,
    maxHeight: 90,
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
