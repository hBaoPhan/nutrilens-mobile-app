import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Svg, { Path, Line } from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';
import { homeStyles } from '../../styles/home.styles';

export function CalorieGaugeCard({
  consumedKcal = 0,
  dailyGoal = 2000,
  remainingKcal = 2000,
  progressPercent = 0,
  onPress,
  children,
}) {
  const { colors } = useTheme();

  // Semicircular Volumetric Calibration Arc
  const radius = 86;
  const strokeWidth = 14;
  const cx = 120;
  const cy = 108;
  const arcLength = Math.PI * radius;
  const clampedPercent = Math.min(100, Math.max(0, progressPercent));
  const strokeDashoffset = arcLength * (1 - clampedPercent / 100);
  const d = `M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`;

  const isOver = dailyGoal > 0 && consumedKcal > dailyGoal;
  const statusLabel =
    dailyGoal <= 0
      ? 'Chưa đặt mục tiêu'
      : isOver
        ? `Vượt mức • ${clampedPercent}%`
        : `Đúng tiến độ • ${clampedPercent}%`;

  // 5 calibration tick lines along the 180-degree arc
  const tickAngles = [180, 135, 90, 45, 0];
  const ticks = tickAngles.map((deg) => {
    const rad = (deg * Math.PI) / 180;
    const outerR = radius;
    const innerR = radius - 9;
    return {
      deg,
      x1: cx + Math.cos(rad) * outerR,
      y1: cy - Math.sin(rad) * outerR,
      x2: cx + Math.cos(rad) * innerR,
      y2: cy - Math.sin(rad) * innerR,
    };
  });

  return (
    <TouchableOpacity
      style={[
        homeStyles.gaugeCard,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
      onPress={onPress}
      activeOpacity={0.92}
      testID="home-calorie-gauge-card"
    >
      <View style={homeStyles.gaugeTopRow}>
        <Text style={[homeStyles.gaugeTopTitle, { color: colors.textMuted }]}>
          Năng Lượng Còn Lại
        </Text>
        <View
          style={[
            homeStyles.gaugeStatusPill,
            { backgroundColor: isOver ? colors.primarySoft : colors.successBg },
          ]}
        >
          <Text
            style={[
              homeStyles.gaugeStatusText,
              { color: isOver ? colors.primary : colors.success },
            ]}
          >
            {statusLabel}
          </Text>
        </View>
      </View>

      <View style={homeStyles.gaugeWrapper}>
        <Svg width={240} height={120} viewBox="0 0 240 120">
          <Path
            d={d}
            fill="none"
            stroke={colors.cardMuted}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Path
            d={d}
            fill="none"
            stroke={isOver ? colors.danger : colors.primary}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${arcLength} ${arcLength}`}
            strokeDashoffset={strokeDashoffset}
          />
          {ticks.map((t) => (
            <Line
              key={t.deg}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={colors.textLight}
              strokeWidth={1.5}
              opacity={0.75}
            />
          ))}
        </Svg>

        <View style={homeStyles.gaugeCenterInfo}>
          <Text
            testID="home-remaining-kcal"
            style={[homeStyles.kcalBigText, { color: colors.text }]}
          >
            {remainingKcal.toLocaleString()}
          </Text>
          <Text style={[homeStyles.kcalSubText, { color: colors.textMuted }]}>
            kcal còn lại • Đã nạp {consumedKcal.toLocaleString()} / {dailyGoal.toLocaleString()}
          </Text>
        </View>
      </View>

      {children ? (
        <>
          <View
            style={[homeStyles.gaugeDivider, { backgroundColor: colors.borderLight }]}
          />
          {children}
        </>
      ) : null}
    </TouchableOpacity>
  );
}
