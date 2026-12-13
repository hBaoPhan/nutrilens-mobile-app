import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { homeStyles } from '../../styles/home.styles';

export function WaterIntakeCard({
  waterMl = 0,
  waterGoalMl = 2200,
  onAddWater,
  onResetWater,
}) {
  const safeGoal = Math.max(500, waterGoalMl || 2200);
  const percent = Math.min(100, Math.round((waterMl / safeGoal) * 100));
  const glassesCount = Math.floor(waterMl / 250);

  return (
    <View style={homeStyles.waterCard} testID="water-intake-card">
      <View style={homeStyles.waterHeader}>
        <View style={homeStyles.waterIconBadge}>
          <Text style={homeStyles.waterIconEmoji}>💧</Text>
        </View>

        <View style={homeStyles.waterHeaderContent}>
          <View style={homeStyles.waterTopRow}>
            <Text style={homeStyles.waterTitle} numberOfLines={1}>
              Lượng Nước Hôm Nay
            </Text>
            <Text testID="water-amount-text" style={homeStyles.waterAmount}>
              {waterMl.toLocaleString()} / {safeGoal.toLocaleString()} ml
            </Text>
          </View>
          <Text testID="water-subtitle-text" style={homeStyles.waterSubtitle}>
            {glassesCount} ly (250ml) • {percent}% mục tiêu
          </Text>
        </View>
      </View>

      <View style={homeStyles.waterTrack}>
        <View style={[homeStyles.waterFill, { width: `${percent}%` }]} />
      </View>

      <View style={homeStyles.waterActionsRow}>
        <TouchableOpacity
          testID="btn-water-add-250"
          style={homeStyles.waterAddBtn}
          onPress={() => onAddWater && onAddWater(250)}
          activeOpacity={0.75}
        >
          <Text style={homeStyles.waterAddBtnText}>+ 250 ml</Text>
        </TouchableOpacity>

        <TouchableOpacity
          testID="btn-water-add-500"
          style={homeStyles.waterAddBtn}
          onPress={() => onAddWater && onAddWater(500)}
          activeOpacity={0.75}
        >
          <Text style={homeStyles.waterAddBtnText}>+ 500 ml</Text>
        </TouchableOpacity>

        <TouchableOpacity
          testID="btn-water-reset"
          style={homeStyles.waterResetBtn}
          onPress={() => onResetWater && onResetWater()}
          activeOpacity={0.75}
        >
          <Text style={homeStyles.waterResetBtnText}>Đặt lại</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
