import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { homeStyles } from '../../styles/home.styles';
import { COLORS } from '../../styles/theme';

export function CalorieGaugeCard({
  consumedKcal = 0,
  dailyGoal = 2000,
  remainingKcal = 2000,
  progressPercent = 0,
  onPress,
}) {
  // Arc parameters for semi-circular gauge
  const radius = 70;
  const strokeWidth = 14;
  const center = 100;
  // Circumference of semi-circle: PI * radius
  const arcLength = Math.PI * radius;
  const clampedPercent = Math.min(100, Math.max(0, progressPercent));
  const strokeDashoffset = arcLength * (1 - clampedPercent / 100);

  // SVG arc path from 180° to 0°
  const d = `M ${center - radius} ${center} A ${radius} ${radius} 0 0 1 ${center + radius} ${center}`;

  return (
    <TouchableOpacity
      style={homeStyles.gaugeCard}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <View style={homeStyles.gaugeWrapper}>
        <Svg width={200} height={115} viewBox="0 0 200 120">
          {/* Background Track Arc */}
          <Path
            d={d}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          {/* Progress Arc */}
          <Path
            d={d}
            fill="none"
            stroke={clampedPercent >= 100 ? COLORS.accent : COLORS.primary}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${arcLength} ${arcLength}`}
            strokeDashoffset={strokeDashoffset}
          />
        </Svg>

        {/* Center Kcal Info Stack */}
        <View style={homeStyles.gaugeCenterInfo}>
          <Text style={homeStyles.flameIcon}>🔥</Text>
          <Text style={homeStyles.kcalBigText}>
            {consumedKcal.toLocaleString()}
          </Text>
          <Text style={homeStyles.kcalSubText}>
            kcal • Còn lại {remainingKcal.toLocaleString()} kcal
          </Text>
        </View>
      </View>

      <View style={homeStyles.kcalGoalBadge}>
        <Text style={homeStyles.kcalGoalText}>
          🎯 Mục tiêu: {dailyGoal.toLocaleString()} kcal ({clampedPercent}%)
        </Text>
      </View>
    </TouchableOpacity>
  );
}
