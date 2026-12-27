import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { normalizeMealRecommendation } from '../../utils/recommendationNormalizer';
import { FoodIconBadge } from '../common/FoodIconBadge';
import { homeStyles } from '../../styles/home.styles';

export function RecommendationCard({ recommendation, onSelectDish }) {
  const { colors } = useTheme();
  const normalized = useMemo(
    () => normalizeMealRecommendation(recommendation),
    [recommendation]
  );

  if (!normalized) return null;

  const dish = normalized.topDish;

  return (
    <View
      style={[
        homeStyles.recommendCard,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
      testID="recommendation-card"
    >
      <View style={homeStyles.recommendHeader}>
        <View
          style={[
            homeStyles.recommendAiBadge,
            { backgroundColor: colors.primarySoft },
          ]}
        >
          <Ionicons name="sparkles" size={13} color={colors.primary} />
          <Text style={[homeStyles.recommendAiText, { color: colors.primary }]}>
            Gợi Ý Thông Minh
          </Text>
        </View>
        <Text
          testID="recommendation-meal-badge"
          style={[homeStyles.recommendMealBadge, { color: colors.textMuted }]}
        >
          {normalized.targetMealType} • {normalized.targetMealKcal} kcal
        </Text>
      </View>

      {dish ? (
        <TouchableOpacity
          testID="recommendation-dish-row"
          style={[
            homeStyles.recommendDishRow,
            { backgroundColor: colors.cardMuted },
          ]}
          onPress={() => onSelectDish && onSelectDish(dish)}
          activeOpacity={0.75}
        >
          <FoodIconBadge
            testID="recommendation-food-icon"
            iconType={dish.iconType}
            bgColor={dish.iconBgColor}
            iconColor={dish.iconColor}
            size={44}
          />
          <View style={homeStyles.recommendDishInfo}>
            <Text
              testID="recommendation-dish-title"
              style={[homeStyles.recommendDishTitle, { color: colors.text }]}
            >
              {dish.displayName}
            </Text>
            <Text
              testID="recommendation-dish-sub"
              style={[homeStyles.recommendDishSub, { color: colors.success }]}
            >
              {dish.suggestedWeightG}g • {dish.estimatedKcal} kcal • Đạm: {dish.proteinG}g | Carb:{' '}
              {dish.carbG}g | Béo: {dish.fatG}g
            </Text>
          </View>
        </TouchableOpacity>
      ) : null}

      {normalized.aiReasoningSummary ? (
        <View
          style={[
            homeStyles.recommendRationaleBox,
            {
              backgroundColor: colors.cardMuted,
              borderColor: colors.borderLight,
            },
          ]}
        >
          <Text
            testID="recommendation-rationale"
            style={[
              homeStyles.recommendRationale,
              { color: colors.textSecondary },
            ]}
          >
            {normalized.aiReasoningSummary}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
