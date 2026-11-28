import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { diaryStyles } from '../../styles/diary.styles';
import { COLORS } from '../../styles/theme';

export function MealLogCard({ log, onEdit, onDelete, onSelectFoodItem }) {
  const mealType = (log.mealType || 'Bữa Ăn').toUpperCase();

  let badgeColor = COLORS.primaryLight;
  let badgeTextColor = COLORS.primaryDark;
  let badgeLabel = 'Bữa Ăn';

  if (mealType.includes('BREAKFAST') || mealType.includes('SÁNG')) {
    badgeColor = '#FEF3C7';
    badgeTextColor = '#B45309';
    badgeLabel = 'Bữa Sáng';
  } else if (mealType.includes('LUNCH') || mealType.includes('TRƯA')) {
    badgeColor = '#FEF9C3';
    badgeTextColor = '#854D0E';
    badgeLabel = 'Bữa Trưa';
  } else if (mealType.includes('DINNER') || mealType.includes('TỐI')) {
    badgeColor = '#FFEDD5';
    badgeTextColor = '#C2410C';
    badgeLabel = 'Bữa Tối';
  }

  const timeStr = log.loggedAt
    ? new Date(log.loggedAt).toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  const runningMins = log.runningMinutesNeeded || Math.ceil((log.totalKcal || 0) / 10);
  const walkingMins = log.walkingMinutesNeeded || Math.ceil((log.totalKcal || 0) / 4.5);

  const confirmDelete = () => {
    Alert.alert(
      'Xóa bữa ăn',
      'Bạn có chắc chắn muốn xóa bản ghi bữa ăn này không?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => onDelete && onDelete(log.id),
        },
      ]
    );
  };

  return (
    <View style={diaryStyles.mealCard} testID={`meal-log-card-${log.id}`}>
      {/* Header */}
      <View style={diaryStyles.mealHeader}>
        <View style={diaryStyles.mealHeaderLeft}>
          <View style={[diaryStyles.mealTypeBadge, { backgroundColor: badgeColor }]}>
            <Text style={[diaryStyles.mealTypeBadgeText, { color: badgeTextColor }]}>
              {badgeLabel}
            </Text>
          </View>
          {timeStr ? <Text style={diaryStyles.mealTimeText}>{timeStr}</Text> : null}
        </View>

        <View style={diaryStyles.mealHeaderActions}>
          {onEdit ? (
            <TouchableOpacity
              testID={`btn-edit-log-${log.id}`}
              style={diaryStyles.mealDeleteBtn}
              onPress={() => onEdit(log)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="create-outline" size={18} color={COLORS.primary} />
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            testID={`btn-delete-log-${log.id}`}
            style={diaryStyles.mealDeleteBtn}
            onPress={confirmDelete}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Dish Items */}
      {log.items && log.items.length > 0 ? (
        log.items.map((item, index) => (
          <TouchableOpacity
            key={item.id || index}
            testID={`meal-item-${log.id}-${index}`}
            style={diaryStyles.dishRow}
            onPress={() => onSelectFoodItem && onSelectFoodItem(item)}
            activeOpacity={0.7}
          >
            <Text style={diaryStyles.dishEmoji}>{item.emoji || '🍲'}</Text>
            <View style={diaryStyles.dishInfo}>
              <Text style={diaryStyles.dishTitle}>
                {item.foodName || item.foodCode}
              </Text>
              <Text style={diaryStyles.dishMetrics}>
                {item.estimatedWeightG ? `${Math.round(item.estimatedWeightG)}g` : ''}
                {item.effectiveVolumeCm3
                  ? ` • ${Math.round(item.effectiveVolumeCm3)} cm³`
                  : ''}
                {item.portionRatio && item.portionRatio !== 1
                  ? ` • Khẩu phần ${Math.round(item.portionRatio * 100)}%`
                  : ''}
              </Text>
            </View>
            <Text style={diaryStyles.cardKcalTotal}>
              {Math.round(item.calculatedKcal || 0)} kcal
            </Text>
          </TouchableOpacity>
        ))
      ) : (
        <View style={diaryStyles.dishRow}>
          <Text style={diaryStyles.dishEmoji}>🍽️</Text>
          <View style={diaryStyles.dishInfo}>
            <Text style={diaryStyles.dishTitle}>Bữa ăn tổng hợp</Text>
          </View>
          <Text style={diaryStyles.cardKcalTotal}>
            {Math.round(log.totalKcal || 0)} kcal
          </Text>
        </View>
      )}

      {/* Macros Row */}
      <View style={diaryStyles.cardSummaryRow}>
        <Text style={diaryStyles.cardKcalTotal}>
          Tổng: {Math.round(log.totalKcal || 0)} kcal
        </Text>
        <View style={diaryStyles.macroPillsRow}>
          <View style={[diaryStyles.macroPill, { backgroundColor: COLORS.proteinBg }]}>
            <Text style={[diaryStyles.macroPillText, { color: COLORS.protein }]}>
              {Math.round(log.totalProteinG || 0)}g Đạm
            </Text>
          </View>
          <View style={[diaryStyles.macroPill, { backgroundColor: COLORS.carbsBg }]}>
            <Text style={[diaryStyles.macroPillText, { color: COLORS.carbs }]}>
              {Math.round(log.totalCarbG || 0)}g Carb
            </Text>
          </View>
          <View style={[diaryStyles.macroPill, { backgroundColor: COLORS.fatBg }]}>
            <Text style={[diaryStyles.macroPillText, { color: COLORS.fat }]}>
              {Math.round(log.totalFatG || 0)}g Béo
            </Text>
          </View>
        </View>
      </View>

      {/* Exercise Burn Time */}
      <View style={diaryStyles.exerciseFooter}>
        <Ionicons name="flame" size={14} color="#15803D" />
        <Text style={diaryStyles.exerciseText}>
          🏃 {runningMins} phút chạy bộ • 🚶 {walkingMins} phút đi bộ
        </Text>
      </View>
    </View>
  );
}
