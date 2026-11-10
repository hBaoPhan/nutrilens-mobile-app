import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { homeStyles } from '../../styles/home.styles';
import { COLORS } from '../../styles/theme';

export function MealQuickCards({
  breakfastKcal = 0,
  lunchKcal = 0,
  dinnerKcal = 0,
  onSelectMeal,
}) {
  const meals = [
    {
      id: 'BREAKFAST',
      title: 'Bữa Sáng',
      emoji: '🌅',
      kcal: breakfastKcal,
      bg: '#FEF3C7',
      color: COLORS.breakfast,
    },
    {
      id: 'LUNCH',
      title: 'Bữa Trưa',
      emoji: '☀️',
      kcal: lunchKcal,
      bg: '#FEF9C3',
      color: COLORS.lunch,
    },
    {
      id: 'DINNER',
      title: 'Bữa Tối',
      emoji: '🌇',
      kcal: dinnerKcal,
      bg: '#FFEDD5',
      color: COLORS.dinner,
    },
  ];

  return (
    <View style={homeStyles.mealCardsRow}>
      {meals.map((meal) => (
        <TouchableOpacity
          key={meal.id}
          style={homeStyles.quickMealCard}
          onPress={() => onSelectMeal && onSelectMeal(meal.id)}
          activeOpacity={0.7}
        >
          <View
            style={[
              homeStyles.quickMealIconWrapper,
              { backgroundColor: meal.bg },
            ]}
          >
            <Text style={homeStyles.quickMealIconEmoji}>{meal.emoji}</Text>
          </View>
          <Text style={homeStyles.quickMealTitle}>{meal.title}</Text>
          <Text style={homeStyles.quickMealKcal}>
            {meal.kcal.toLocaleString()}
          </Text>
          <Text style={homeStyles.quickMealUnit}>kcal</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
