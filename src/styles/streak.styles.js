import { StyleSheet } from 'react-native';
import { COLORS, RADIUS, SHADOWS } from './theme';

export const streakStyles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  pillActive: {
    backgroundColor: '#FFF7ED',
    borderColor: '#FDBA74',
  },
  countText: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.textMuted,
  },
  countTextActive: {
    color: '#EA580C',
  },
  unitText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  unitTextActive: {
    color: '#C2410C',
  },
});
