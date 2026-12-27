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
  const isEatCleanCombo =
    normalized.recommendationType === 'EAT_CLEAN_COMBO' &&
    Array.isArray(normalized.comboItems) &&
    normalized.comboItems.length > 0;
  const isNoSafeMatch = normalized.recommendationType === 'NO_SAFE_MATCH';

  const badgeBg = isNoSafeMatch
    ? colors.dangerBg || '#FEE2E2'
    : isEatCleanCombo
      ? colors.successBg || '#DCFCE7'
      : colors.primarySoft;
  const badgeColor = isNoSafeMatch
    ? colors.danger
    : isEatCleanCombo
      ? colors.success
      : colors.primary;
  const badgeLabel = isNoSafeMatch
    ? 'Bảo Vệ Dị Ứng'
    : isEatCleanCombo
      ? 'Combo Eat Clean'
      : 'Gợi Ý Thông Minh';
  const badgeIcon = isNoSafeMatch
    ? 'shield-checkmark'
    : isEatCleanCombo
      ? 'leaf'
      : 'sparkles';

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
          testID="recommendation-type-badge"
          style={[homeStyles.recommendAiBadge, { backgroundColor: badgeBg }]}
        >
          <Ionicons name={badgeIcon} size={13} color={badgeColor} />
          <Text style={[homeStyles.recommendAiText, { color: badgeColor }]}>
            {badgeLabel}
          </Text>
        </View>
        <Text
          testID="recommendation-meal-badge"
          style={[homeStyles.recommendMealBadge, { color: colors.textMuted }]}
        >
          {normalized.targetMealType} • {normalized.targetMealKcal} kcal
        </Text>
      </View>

      {isNoSafeMatch ? (
        <View
          testID="recommendation-allergy-guard"
          style={[
            homeStyles.recommendAllergyGuardBox,
            {
              backgroundColor: colors.dangerBg || '#FEF2F2',
              borderColor: colors.dangerBorder || colors.danger,
            },
          ]}
        >
          <Ionicons name="alert-circle" size={20} color={colors.danger} />
          <View style={homeStyles.recommendAllergyGuardTextWrap}>
            <Text
              style={[
                homeStyles.recommendAllergyGuardTitle,
                { color: colors.danger },
              ]}
            >
              Chưa có món an toàn tuyệt đối trong danh mục
            </Text>
            <Text
              style={[
                homeStyles.recommendAllergyGuardBody,
                { color: colors.textSecondary },
              ]}
            >
              {normalized.clinicalWarnings?.[0] ||
                'Toàn bộ món ứng viên hiện trùng với hồ sơ dị ứng của bạn.'}
            </Text>
          </View>
        </View>
      ) : null}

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

      {isEatCleanCombo ? (
        <View
          testID="recommendation-combo-list"
          style={[
            homeStyles.recommendComboContainer,
            {
              backgroundColor: colors.cardMuted,
              borderColor: colors.borderLight,
            },
          ]}
        >
          <Text
            style={[
              homeStyles.recommendComboHeader,
              { color: colors.textMuted },
            ]}
          >
            Thành phần đĩa Eat Clean ({normalized.comboItems.length} nhóm chất)
          </Text>
          {normalized.comboItems.map((part, idx) => (
            <View
              key={`${part.foodCode || idx}_${idx}`}
              testID={`recommendation-combo-item-${idx}`}
              style={homeStyles.recommendComboItemRow}
            >
              <FoodIconBadge
                iconType={part.iconType}
                bgColor={part.iconBgColor}
                iconColor={part.iconColor}
                size={30}
              />
              <View style={homeStyles.recommendComboItemInfo}>
                <Text
                  style={[
                    homeStyles.recommendComboItemName,
                    { color: colors.text },
                  ]}
                  numberOfLines={1}
                >
                  {part.displayName}
                </Text>
                <Text
                  style={[
                    homeStyles.recommendComboItemMeta,
                    { color: colors.textMuted },
                  ]}
                >
                  {part.suggestedWeightG}g • {part.estimatedKcal} kcal • Đạm {part.proteinG}g
                </Text>
              </View>
            </View>
          ))}
        </View>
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
