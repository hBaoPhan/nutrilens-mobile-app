import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { findFoodByCode } from '../../constants/foodsData';
import { FoodIconBadge } from '../common/FoodIconBadge';
import { diaryStyles } from '../../styles/diary.styles';

export function MealLogCard({ log, onEdit, onDelete, onSelectFoodItem }) {
  const { colors } = useTheme();
  const mealType = (log.mealType || 'Bữa Ăn').toUpperCase();

  let ribbonColor = colors.primary;
  let badgeLabel = 'Bữa Ăn';

  if (mealType.includes('BREAKFAST') || mealType.includes('SÁNG')) {
    ribbonColor = colors.breakfast;
    badgeLabel = 'Bữa Sáng';
  } else if (mealType.includes('LUNCH') || mealType.includes('TRƯA')) {
    ribbonColor = colors.lunch;
    badgeLabel = 'Bữa Trưa';
  } else if (mealType.includes('DINNER') || mealType.includes('TỐI')) {
    ribbonColor = colors.dinner;
    badgeLabel = 'Bữa Tối';
  }

  const timeStr = log.loggedAt
    ? new Date(log.loggedAt).toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  const runningMins =
    log.runningMinutesNeeded || Math.ceil((log.totalKcal || 0) / 10);
  const walkingMins =
    log.walkingMinutesNeeded || Math.ceil((log.totalKcal || 0) / 4.5);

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
    <View
      style={[
        diaryStyles.mealCard,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderTopColor: ribbonColor,
        },
      ]}
      testID={`meal-log-card-${log.id}`}
    >
      {/* Header */}
      <View
        style={[
          diaryStyles.mealHeader,
          { borderBottomColor: colors.borderLight },
        ]}
      >
        <View style={diaryStyles.mealHeaderLeft}>
          <View
            style={[diaryStyles.mealTypeBadge, { backgroundColor: ribbonColor }]}
          >
            <Text style={diaryStyles.mealTypeBadgeText}>{badgeLabel}</Text>
          </View>
          {timeStr ? (
            <Text style={[diaryStyles.mealTimeText, { color: colors.textMuted }]}>
              {timeStr}
            </Text>
          ) : null}
        </View>

        <View style={diaryStyles.mealHeaderActions}>
          {onEdit ? (
            <TouchableOpacity
              testID={`btn-edit-log-${log.id}`}
              style={diaryStyles.mealDeleteBtn}
              onPress={() => onEdit(log)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityLabel="Chỉnh sửa bữa ăn"
            >
              <Ionicons
                name="create-outline"
                size={19}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            testID={`btn-delete-log-${log.id}`}
            style={diaryStyles.mealDeleteBtn}
            onPress={confirmDelete}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel="Xóa bữa ăn"
          >
            <Ionicons name="trash-outline" size={19} color={colors.danger} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Dish Items */}
      {log.items && log.items.length > 0 ? (
        log.items.map((item, index) => {
          const matched = findFoodByCode(item.foodCode);
          return (
            <TouchableOpacity
              key={item.id || index}
              testID={`meal-item-${log.id}-${index}`}
              style={diaryStyles.dishRow}
              onPress={() => onSelectFoodItem && onSelectFoodItem(item)}
              activeOpacity={0.7}
            >
              <FoodIconBadge
                iconType={item.iconType || matched?.iconType}
                bgColor={item.iconBgColor || matched?.iconBgColor}
                iconColor={item.iconColor || matched?.iconColor}
                size={38}
              />
              <View style={diaryStyles.dishInfo}>
                <Text
                  style={[diaryStyles.dishTitle, { color: colors.text }]}
                  numberOfLines={1}
                >
                  {item.foodName || item.foodCode}
                </Text>
                <Text
                  style={[diaryStyles.dishMetrics, { color: colors.textMuted }]}
                >
                  {item.estimatedWeightG
                    ? `${Math.round(item.estimatedWeightG)}g`
                    : ''}
                  {item.effectiveVolumeCm3
                    ? ` • ${Math.round(item.effectiveVolumeCm3)} cm³`
                    : ''}
                  {item.portionRatio && item.portionRatio !== 1
                    ? ` • Khẩu phần ${Math.round(item.portionRatio * 100)}%`
                    : ''}
                </Text>
              </View>
              <Text style={[diaryStyles.cardKcalTotal, { color: colors.text }]}>
                {Math.round(item.calculatedKcal || 0)} kcal
              </Text>
            </TouchableOpacity>
          );
        })
      ) : (
        <View style={diaryStyles.dishRow}>
          <FoodIconBadge size={38} />
          <View style={diaryStyles.dishInfo}>
            <Text style={[diaryStyles.dishTitle, { color: colors.text }]}>
              Bữa ăn tổng hợp
            </Text>
          </View>
          <Text style={[diaryStyles.cardKcalTotal, { color: colors.text }]}>
            {Math.round(log.totalKcal || 0)} kcal
          </Text>
        </View>
      )}

      {/* Macros Row */}
      <View
        style={[
          diaryStyles.cardSummaryRow,
          { borderTopColor: colors.borderLight },
        ]}
      >
        <Text style={[diaryStyles.cardKcalTotal, { color: colors.text }]}>
          Tổng: {Math.round(log.totalKcal || 0)} kcal
        </Text>
        <View style={diaryStyles.macroPillsRow}>
          <View
            style={[
              diaryStyles.macroPill,
              { backgroundColor: colors.proteinBg },
            ]}
          >
            <Text style={[diaryStyles.macroPillText, { color: colors.protein }]}>
              {Math.round(log.totalProteinG || 0)}g Đạm
            </Text>
          </View>
          <View
            style={[diaryStyles.macroPill, { backgroundColor: colors.carbsBg }]}
          >
            <Text style={[diaryStyles.macroPillText, { color: colors.carbs }]}>
              {Math.round(log.totalCarbG || 0)}g Carb
            </Text>
          </View>
          <View
            style={[diaryStyles.macroPill, { backgroundColor: colors.fatBg }]}
          >
            <Text style={[diaryStyles.macroPillText, { color: colors.fat }]}>
              {Math.round(log.totalFatG || 0)}g Béo
            </Text>
          </View>
        </View>
      </View>

      {/* Exercise Burn Footer */}
      <View
        style={[
          diaryStyles.exerciseFooter,
          { backgroundColor: colors.successBg },
        ]}
      >
        <Ionicons name="fitness-outline" size={15} color={colors.success} />
        <Text style={[diaryStyles.exerciseText, { color: colors.success }]}>
          Tiêu hao: {runningMins} phút chạy bộ • {walkingMins} phút đi bộ
        </Text>
      </View>
    </View>
  );
}
