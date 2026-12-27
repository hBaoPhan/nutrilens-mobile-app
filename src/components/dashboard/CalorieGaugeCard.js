import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Svg, { Path, Circle, Defs, ClipPath, G, Line } from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';
import { homeStyles } from '../../styles/home.styles';

const START_ANGLE = 193;
const END_ANGLE = -13;
const TOTAL_SWEEP = START_ANGLE - END_ANGLE; // 206 deg horseshoe arc

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy - r * Math.sin(rad),
  };
}

function describeArc(cx, cy, r, startDeg, endDeg) {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const sweep = Math.abs(startDeg - endDeg);
  const largeArcFlag = sweep > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

function describeArcBand(cx, cy, outerR, innerR, startDeg, endDeg) {
  const outerStart = polarToCartesian(cx, cy, outerR, startDeg);
  const outerEnd = polarToCartesian(cx, cy, outerR, endDeg);
  const innerEnd = polarToCartesian(cx, cy, innerR, endDeg);
  const innerStart = polarToCartesian(cx, cy, innerR, startDeg);
  const largeArcFlag = Math.abs(startDeg - endDeg) > 180 ? 1 : 0;

  return [
    `M ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 ${largeArcFlag} 1 ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
    `L ${innerEnd.x.toFixed(2)} ${innerEnd.y.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 ${largeArcFlag} 0 ${innerStart.x.toFixed(2)} ${innerStart.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

export function CalorieGaugeCard({
  consumedKcal = 0,
  dailyGoal = 2000,
  remainingKcal = 2000,
  progressPercent = 0,
  onPress,
  children,
}) {
  const { colors, isDark } = useTheme();

  const width = 264;
  const height = 152;
  const cx = 132;
  const cy = 118;
  const radius = 92;
  const strokeWidth = 28;
  const outerR = radius + strokeWidth / 2;
  const innerR = radius - strokeWidth / 2;

  const clampedPercent = Math.min(100, Math.max(0, progressPercent));
  const isOver = dailyGoal > 0 && consumedKcal > dailyGoal;
  const activeColor = isOver ? colors.danger : colors.primary;
  const trackFillColor = isDark ? '#202824' : '#ECEFF1';
  const hatchColor = isDark ? '#2E3934' : '#DDE3E7';

  const { fullTrackPath, trackBandPath, hatchLines } = useMemo(() => {
    const lines = [];
    for (let x = -160; x <= width + 160; x += 7) {
      lines.push({ x1: x, y1: 0, x2: x + 160, y2: 160 });
    }
    return {
      fullTrackPath: describeArc(cx, cy, radius, START_ANGLE, END_ANGLE),
      trackBandPath: describeArcBand(cx, cy, outerR, innerR, START_ANGLE, END_ANGLE),
      hatchLines: lines,
    };
  }, []);

  // Active arc geometry + rounded leading tip with inner white dot
  const progressAngle = START_ANGLE - (clampedPercent / 100) * TOTAL_SWEEP;
  const hasProgress = clampedPercent > 0;
  const progressArcPath = hasProgress
    ? describeArc(cx, cy, radius, START_ANGLE, Math.min(START_ANGLE - 1, progressAngle))
    : null;
  const tipPoint = hasProgress
    ? polarToCartesian(cx, cy, radius, progressAngle)
    : null;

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
      <View style={homeStyles.gaugeWrapper}>
        <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <Defs>
            <ClipPath id="calorieGaugeTrackClip">
              <Path d={trackBandPath} />
            </ClipPath>
          </Defs>

          {/* Base Unfilled Track */}
          <Path
            d={fullTrackPath}
            fill="none"
            stroke={trackFillColor}
            strokeWidth={strokeWidth}
            strokeLinecap="butt"
          />

          {/* Subtle Diagonal Hatch Stripes Clipped to Track */}
          <G clipPath="url(#calorieGaugeTrackClip)">
            {hatchLines.map((ln, idx) => (
              <Line
                key={idx}
                x1={ln.x1}
                y1={ln.y1}
                x2={ln.x2}
                y2={ln.y2}
                stroke={hatchColor}
                strokeWidth={2}
              />
            ))}
          </G>

          {/* Active Progress Arc (flat start + rounded leading tip with crisp dot) */}
          {hasProgress ? (
            <G>
              <Path
                d={progressArcPath}
                fill="none"
                stroke={activeColor}
                strokeWidth={strokeWidth}
                strokeLinecap="butt"
              />
              <Circle
                cx={tipPoint.x}
                cy={tipPoint.y}
                r={strokeWidth / 2}
                fill={activeColor}
              />
              <Circle
                cx={tipPoint.x}
                cy={tipPoint.y}
                r={5.5}
                fill={colors.card}
              />
            </G>
          ) : null}
        </Svg>

        {/* Center Readout Stack: Droplet Icon + Consumed Kcal + Remaining Kcal Only */}
        <View style={homeStyles.gaugeCenterInfo}>
          <Svg width={14} height={18} viewBox="0 0 14 18" style={homeStyles.gaugeFlameIcon}>
            <Path
              d="M7 1.2C7 1.2 1.8 7.8 1.8 11.8C1.8 14.7 4.1 17 7 17C9.9 17 12.2 14.7 12.2 11.8C12.2 7.8 7 1.2 7 1.2Z"
              fill={colors.text}
            />
          </Svg>
          <Text
            testID="home-consumed-kcal"
            style={[homeStyles.kcalBigText, { color: colors.text }]}
          >
            {consumedKcal.toLocaleString()}
          </Text>
          <Text
            testID="home-remaining-kcal"
            style={[homeStyles.kcalSubText, { color: colors.textMuted }]}
          >
            Còn lại {remainingKcal.toLocaleString()} kcal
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
