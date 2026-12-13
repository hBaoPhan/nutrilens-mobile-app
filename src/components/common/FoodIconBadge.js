import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../../styles/theme';

const ICON_TYPE_MAP = {
  noodle: 'noodles',
  soup: 'bowl-mix',
  rice: 'rice',
  grain: 'barley',
  bread: 'baguette',
  meat: 'food-drumstick',
  seafood: 'fish',
  egg: 'egg',
  vegetable: 'broccoli',
  carrot: 'carrot',
  salad: 'food-apple-outline',
  citrus: 'fruit-citrus',
  banana: 'food-variant',
  apple: 'food-apple',
  coconut: 'fruit-cherries',
  dairy: 'cup',
  watermelon: 'fruit-watermelon',
};

export function resolveVectorIconName(iconType) {
  const key = String(iconType || '').trim().toLowerCase();
  return ICON_TYPE_MAP[key] || 'silverware-fork-knife';
}

/**
 * Vector food icon badge matching Unity commit 869915b (procedural vector food icon badge).
 */
export function FoodIconBadge({
  iconType = 'salad',
  bgColor = '#E0F2F1',
  iconColor = COLORS.primary,
  size = 44,
  testID = 'food-icon-badge',
}) {
  const iconName = resolveVectorIconName(iconType);
  const iconSize = Math.round(size * 0.56);

  return (
    <View
      testID={testID}
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          backgroundColor: bgColor || '#E0F2F1',
        },
      ]}
    >
      <MaterialCommunityIcons
        name={iconName}
        size={iconSize}
        color={iconColor || COLORS.primary}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
