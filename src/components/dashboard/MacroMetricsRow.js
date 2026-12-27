import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { homeStyles } from '../../styles/home.styles';

export function MacroMetricsRow({
  proteinG = 0,
  carbsG = 0,
  fatG = 0,
  targetProtein = 150,
  targetCarbs = 200,
  targetFat = 67,
}) {
  const { colors } = useTheme();

  const macros = [
    {
      id: 'protein',
      label: 'Chất đạm',
      value: proteinG,
      target: targetProtein,
      color: colors.protein,
    },
    {
      id: 'carbs',
      label: 'Tinh bột',
      value: carbsG,
      target: targetCarbs,
      color: colors.carbs,
    },
    {
      id: 'fat',
      label: 'Chất béo',
      value: fatG,
      target: targetFat,
      color: colors.fat,
    },
  ];

  return (
    <View style={homeStyles.macroRow}>
      {macros.map((m) => {
        const safeTarget = m.target > 0 ? m.target : 0;
        const pct = safeTarget > 0 ? Math.min(100, Math.round((m.value / safeTarget) * 100)) : 0;

        return (
          <View key={m.id} style={homeStyles.macroCol}>
            <View style={homeStyles.macroHeadRow}>
              <Text style={[homeStyles.macroLabel, { color: colors.textMuted }]}>
                {m.label}
              </Text>
              <Text style={[homeStyles.macroPercent, { color: colors.textMuted }]}>
                {pct}%
              </Text>
            </View>
            <View
              style={[homeStyles.macroBarTrack, { backgroundColor: colors.cardMuted }]}
            >
              <View
                style={[
                  homeStyles.macroBarFill,
                  { width: `${pct}%`, backgroundColor: m.color },
                ]}
              />
            </View>
            <Text style={[homeStyles.macroValue, { color: colors.text }]}>
              {m.value} / {m.target}g
            </Text>
          </View>
        );
      })}
    </View>
  );
}
