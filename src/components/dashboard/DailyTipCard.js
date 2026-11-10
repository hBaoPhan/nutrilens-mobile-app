import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { homeStyles } from '../../styles/home.styles';
import { COLORS } from '../../styles/theme';

export function DailyTipCard({ tip, onShuffle }) {
  if (!tip) return null;

  return (
    <TouchableOpacity
      style={homeStyles.tipCard}
      onPress={onShuffle}
      activeOpacity={0.85}
    >
      <View style={homeStyles.tipHeader}>
        <View style={homeStyles.tipBadge}>
          <Text style={homeStyles.tipBadgeText}>{tip.category}</Text>
        </View>
        <TouchableOpacity
          style={homeStyles.tipRefreshBtn}
          onPress={onShuffle}
          activeOpacity={0.7}
        >
          <Ionicons name="refresh" size={16} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <View style={homeStyles.tipContentRow}>
        <View style={homeStyles.tipIconCircle}>
          <Text style={homeStyles.tipIconEmoji}>{tip.emoji || '🥗'}</Text>
        </View>
        <View style={homeStyles.tipTextWrapper}>
          <Text style={homeStyles.tipTitle}>{tip.title}</Text>
          <Text style={homeStyles.tipDescription}>{tip.content}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}
