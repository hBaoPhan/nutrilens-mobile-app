import React from 'react';
import { View, Text } from 'react-native';
import { homeStyles } from '../../styles/home.styles';
import { COLORS } from '../../styles/theme';

export function MacroMetricsRow({
  proteinG = 0,
  carbsG = 0,
  fatG = 0,
  targetProtein = 150,
  targetCarbs = 200,
  targetFat = 67,
}) {
  const macros = [
    {
      id: 'carbs',
      label: 'Tinh bột',
      value: carbsG,
      target: targetCarbs,
      color: COLORS.carbs,
    },
    {
      id: 'fat',
      label: 'Chất béo',
      value: fatG,
      target: targetFat,
      color: COLORS.fat,
    },
    {
      id: 'protein',
      label: 'Chất đạm',
      value: proteinG,
      target: targetProtein,
      color: COLORS.protein,
    },
  ];

  return (
    <View style={homeStyles.macroRow}>
      {macros.map((m) => {
        const ratio = Math.min(1, m.value / (m.target || 1));
        const fillWidth = `${Math.round(ratio * 100)}%`;

        return (
          <View key={m.id} style={homeStyles.macroCol}>
            <Text style={homeStyles.macroLabel}>{m.label}</Text>
            <View style={homeStyles.macroBarTrack}>
              <View
                style={[
                  homeStyles.macroBarFill,
                  { width: fillWidth, backgroundColor: m.color },
                ]}
              />
            </View>
            <Text style={homeStyles.macroValue}>
              {m.value} / {m.target}g
            </Text>
          </View>
        );
      })}
    </View>
  );
}
