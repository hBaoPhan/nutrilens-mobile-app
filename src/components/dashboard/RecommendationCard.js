import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { homeStyles } from '../../styles/home.styles';
import { COLORS } from '../../styles/theme';

export function RecommendationCard({ recommendation, onSelectDish }) {
  if (!recommendation) return null;

  const dish =
    recommendation.recommendedDishes && recommendation.recommendedDishes.length > 0
      ? recommendation.recommendedDishes[0]
      : null;

  return (
    <View style={homeStyles.recommendCard}>
      <View style={homeStyles.recommendHeader}>
        <View style={homeStyles.recommendAiBadge}>
          <Text style={homeStyles.recommendAiText}>✨ Gợi Ý Thông Minh</Text>
        </View>
        <Text style={homeStyles.recommendMealBadge}>
          {recommendation.targetMealType || 'Bữa Ăn Tiếp Theo'} •{' '}
          {recommendation.targetMealKcal || 500} kcal
        </Text>
      </View>

      {dish && (
        <TouchableOpacity
          style={homeStyles.recommendDishRow}
          onPress={() => onSelectDish && onSelectDish(dish)}
          activeOpacity={0.7}
        >
          <Text style={homeStyles.recommendDishEmoji}>{dish.emoji || '🍲'}</Text>
          <View style={{ flex: 1 }}>
            <Text style={homeStyles.recommendDishTitle}>
              {dish.displayName || dish.foodCode}
            </Text>
            <Text style={homeStyles.recommendDishSub}>
              {dish.estimatedKcal || dish.kcal} kcal • {dish.proteinG || 0}g Đạm •{' '}
              {dish.suggestedWeightG || 250}g
            </Text>
          </View>
        </TouchableOpacity>
      )}

      {recommendation.aiReasoningSummary ? (
        <Text style={homeStyles.recommendRationale}>
          "{recommendation.aiReasoningSummary}"
        </Text>
      ) : null}
    </View>
  );
}
