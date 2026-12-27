import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { homeStyles } from '../../styles/home.styles';

export function DailyTipCard({ tip, onShuffle }) {
  const { colors } = useTheme();
  if (!tip) return null;

  return (
    <TouchableOpacity
      style={[
        homeStyles.tipCard,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
      onPress={onShuffle}
      activeOpacity={0.85}
    >
      <View style={homeStyles.tipHeader}>
        <View style={[homeStyles.tipBadge, { backgroundColor: colors.successBg }]}>
          <Text style={[homeStyles.tipBadgeText, { color: colors.success }]}>
            {tip.category}
          </Text>
        </View>
        <TouchableOpacity
          style={[homeStyles.tipRefreshBtn, { backgroundColor: colors.cardMuted }]}
          onPress={onShuffle}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Đổi mẹo dinh dưỡng"
        >
          <Ionicons name="refresh" size={16} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={homeStyles.tipContentRow}>
        <View
          style={[homeStyles.tipIconCircle, { backgroundColor: colors.successBg }]}
        >
          <Ionicons name="bulb-outline" size={20} color={colors.success} />
        </View>
        <View style={homeStyles.tipTextWrapper}>
          <Text style={[homeStyles.tipTitle, { color: colors.text }]}>
            {tip.title}
          </Text>
          <Text style={[homeStyles.tipDescription, { color: colors.textMuted }]}>
            {tip.content}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}
