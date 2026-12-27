import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { normalizeMealRecommendation } from '../../utils/recommendationNormalizer';
import { FoodIconBadge } from '../common/FoodIconBadge';
import { homeStyles } from '../../styles/home.styles';

export function RecommendationCard({ recommendation, onSelectDish }) {
  const normalized = useMemo(
    () => normalizeMealRecommendation(recommendation),
    [recommendation]
  );

  if (!normalized) return null;

  const dish = normalized.topDish;

  return (
    <View style={homeStyles.recommendCard} testID="recommendation-card">
      <View style={homeStyles.recommendHeader}>
        <View style={homeStyles.recommendAiBadge}>
          <Ionicons name="sparkles" size={13} color="#86EFAC" />
          <Text style={homeStyles.recommendAiText}>Gợi Ý Thông Minh</Text>
        </View>
        <Text testID="recommendation-meal-badge" style={homeStyles.recommendMealBadge}>
          {normalized.targetMealType} • {normalized.targetMealKcal} kcal
        </Text>
      </View>

      {dish ? (
        <TouchableOpacity
          testID="recommendation-dish-row"
          style={homeStyles.recommendDishRow}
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
            <Text testID="recommendation-dish-title" style={homeStyles.recommendDishTitle}>
              {dish.displayName}
            </Text>
            <Text testID="recommendation-dish-sub" style={homeStyles.recommendDishSub}>
              {dish.suggestedWeightG}g • {dish.estimatedKcal} kcal • Đạm: {dish.proteinG}g | Carb:{' '}
              {dish.carbG}g | Béo: {dish.fatG}g
            </Text>
          </View>
        </TouchableOpacity>
      ) : null}

      {normalized.aiReasoningSummary ? (
        <View style={homeStyles.recommendRationaleBox}>
          <Text testID="recommendation-rationale" style={homeStyles.recommendRationale}>
            {normalized.aiReasoningSummary}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
