import { StyleSheet } from 'react-native';
import { COLORS, RADIUS, TYPOGRAPHY } from './theme';

export const streakStyles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pillActive: {
    backgroundColor: COLORS.surfaceInverse,
    borderColor: COLORS.surfaceInverse,
  },
  countText: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.textMuted,
    ...TYPOGRAPHY.tabularNums,
  },
  countTextActive: {
    color: COLORS.textInverse,
  },
  unitText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  unitTextActive: {
    color: COLORS.textInverseMuted,
  },
});
