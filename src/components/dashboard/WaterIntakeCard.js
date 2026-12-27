import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { homeStyles } from '../../styles/home.styles';

const WATER_SEGMENTS = 9;

export function WaterIntakeCard({
  waterMl = 0,
  waterGoalMl = 2200,
  onAddWater,
  onResetWater,
}) {
  const { colors } = useTheme();
  const safeGoal = Math.max(500, waterGoalMl || 2200);
  const percent = Math.min(100, Math.round((waterMl / safeGoal) * 100));
  const glassesCount = Math.floor(waterMl / 250);
  const filledSegments = Math.min(
    WATER_SEGMENTS,
    Math.round((percent / 100) * WATER_SEGMENTS)
  );

  return (
    <View
      style={[
        homeStyles.waterCard,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
      testID="water-intake-card"
    >
      <View style={homeStyles.waterHeader}>
        <View
          style={[homeStyles.waterIconBadge, { backgroundColor: colors.waterBg }]}
        >
          <Ionicons name="water" size={20} color={colors.water} />
        </View>

        <View style={homeStyles.waterHeaderContent}>
          <View style={homeStyles.waterTopRow}>
            <Text
              style={[homeStyles.waterTitle, { color: colors.text }]}
              numberOfLines={1}
            >
              Lượng Nước Hôm Nay
            </Text>
            <Text
              testID="water-amount-text"
              style={[homeStyles.waterAmount, { color: colors.water }]}
            >
              {waterMl.toLocaleString()} / {safeGoal.toLocaleString()} ml
            </Text>
          </View>
          <Text
            testID="water-subtitle-text"
            style={[homeStyles.waterSubtitle, { color: colors.textMuted }]}
          >
            {glassesCount} ly (250ml) • {percent}% mục tiêu
          </Text>
        </View>
      </View>

      <View testID="water-segments-track" style={homeStyles.waterSegmentsRow}>
        {Array.from({ length: WATER_SEGMENTS }, (_, idx) => {
          const isFilled = idx < filledSegments;
          return (
            <View
              key={idx}
              style={[
                homeStyles.waterSegment,
                { backgroundColor: isFilled ? colors.water : colors.waterBg },
              ]}
            />
          );
        })}
      </View>

      <View style={homeStyles.waterActionsRow}>
        <TouchableOpacity
          testID="btn-water-add-250"
          style={[homeStyles.waterAddBtn, { backgroundColor: colors.waterBg }]}
          onPress={() => onAddWater && onAddWater(250)}
          activeOpacity={0.75}
        >
          <Text style={[homeStyles.waterAddBtnText, { color: colors.waterDark }]}>
            + 250 ml
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          testID="btn-water-add-500"
          style={[homeStyles.waterAddBtn, { backgroundColor: colors.waterBg }]}
          onPress={() => onAddWater && onAddWater(500)}
          activeOpacity={0.75}
        >
          <Text style={[homeStyles.waterAddBtnText, { color: colors.waterDark }]}>
            + 500 ml
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          testID="btn-water-reset"
          style={[homeStyles.waterResetBtn, { backgroundColor: colors.cardMuted }]}
          onPress={() => onResetWater && onResetWater()}
          activeOpacity={0.75}
        >
          <Text style={[homeStyles.waterResetBtnText, { color: colors.textMuted }]}>
            Đặt lại
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
