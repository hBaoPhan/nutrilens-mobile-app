import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { homeStyles } from '../../styles/home.styles';

export function MealQuickCards({
  breakfastKcal = 0,
  lunchKcal = 0,
  dinnerKcal = 0,
  onSelectMeal,
}) {
  const { colors } = useTheme();

  const meals = [
    {
      id: 'BREAKFAST',
      title: 'Bữa Sáng',
      icon: 'sunny-outline',
      kcal: breakfastKcal,
      ribbon: colors.breakfast,
    },
    {
      id: 'LUNCH',
      title: 'Bữa Trưa',
      icon: 'partly-sunny-outline',
      kcal: lunchKcal,
      ribbon: colors.lunch,
    },
    {
      id: 'DINNER',
      title: 'Bữa Tối',
      icon: 'moon-outline',
      kcal: dinnerKcal,
      ribbon: colors.dinner,
    },
  ];

  return (
    <View style={homeStyles.mealCardsRow}>
      {meals.map((meal) => (
        <TouchableOpacity
          key={meal.id}
          style={[
            homeStyles.quickMealCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderTopColor: meal.ribbon,
            },
          ]}
          onPress={() => onSelectMeal && onSelectMeal(meal.id)}
          activeOpacity={0.75}
        >
          <View style={homeStyles.quickMealHeaderRow}>
            <Text style={[homeStyles.quickMealTitle, { color: colors.textMuted }]}>
              {meal.title}
            </Text>
            <Ionicons name={meal.icon} size={15} color={meal.ribbon} />
          </View>
          <View style={homeStyles.quickMealKcalRow}>
            <Text style={[homeStyles.quickMealKcal, { color: colors.text }]}>
              {meal.kcal.toLocaleString()}
            </Text>
            <Text style={[homeStyles.quickMealUnit, { color: colors.textMuted }]}>
              kcal
            </Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}
