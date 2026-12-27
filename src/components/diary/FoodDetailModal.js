import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { findFoodByCode } from '../../constants/foodsData';
import { FoodIconBadge } from '../common/FoodIconBadge';
import { diaryStyles } from '../../styles/diary.styles';
import { commonStyles } from '../../styles/common.styles';

const PORTION_OPTIONS = [0.5, 0.75, 1.0, 1.5, 2.0];

export function FoodDetailModal({ visible, foodItem, onClose }) {
  const { colors } = useTheme();
  const [portion, setPortion] = useState(1.0);

  if (!foodItem) return null;

  const matched = findFoodByCode(foodItem.foodCode);
  const baseKcal = foodItem.calculatedKcal || foodItem.kcal || 300;
  const baseWeight = foodItem.estimatedWeightG || foodItem.weightG || 200;
  const baseVolume = foodItem.effectiveVolumeCm3 || foodItem.volumeCm3 || 210;
  const baseProtein = foodItem.proteinG || 15;
  const baseCarbs = foodItem.carbsG || foodItem.carbG || 40;
  const baseFat = foodItem.fatG || 10;

  const adjKcal = Math.round(baseKcal * portion);
  const adjWeight = Math.round(baseWeight * portion);
  const adjVolume = Math.round(baseVolume * portion);
  const adjProtein = Math.round(baseProtein * portion);
  const adjCarbs = Math.round(baseCarbs * portion);
  const adjFat = Math.round(baseFat * portion);
  const runningMins = Math.ceil(adjKcal / 10);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={diaryStyles.modalBackdrop}>
        <View
          style={[
            diaryStyles.modalContent,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={diaryStyles.modalHeroBadgeWrap}>
            <FoodIconBadge
              iconType={foodItem.iconType || matched?.iconType}
              bgColor={foodItem.iconBgColor || matched?.iconBgColor}
              iconColor={foodItem.iconColor || matched?.iconColor}
              size={56}
            />
          </View>
          <Text style={[diaryStyles.modalTitle, { color: colors.text }]}>
            {foodItem.foodName || foodItem.name || foodItem.displayName}
          </Text>
          <Text style={[diaryStyles.modalSubtitle, { color: colors.textMuted }]}>
            {adjKcal} kcal • {adjWeight}g • {adjVolume} cm³
          </Text>

          <View
            style={[
              diaryStyles.portionSliderContainer,
              { backgroundColor: colors.cardMuted },
            ]}
          >
            <View style={diaryStyles.portionLabelRow}>
              <Text
                style={[diaryStyles.portionLabel, { color: colors.textSecondary }]}
              >
                Điều chỉnh khẩu phần
              </Text>
              <Text style={[diaryStyles.portionValue, { color: colors.primary }]}>
                {Math.round(portion * 100)}%
              </Text>
            </View>

            <View style={diaryStyles.portionButtonsRow}>
              {PORTION_OPTIONS.map((ratio) => {
                const isActive = portion === ratio;
                return (
                  <TouchableOpacity
                    key={ratio}
                    style={[
                      diaryStyles.portionBtn,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                      isActive && {
                        backgroundColor: colors.surfaceInverse,
                        borderColor: colors.surfaceInverse,
                      },
                    ]}
                    onPress={() => setPortion(ratio)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        diaryStyles.portionBtnText,
                        {
                          color: isActive
                            ? colors.textInverse
                            : colors.textSecondary,
                        },
                      ]}
                    >
                      {Math.round(ratio * 100)}%
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View
            style={[
              diaryStyles.cardSummaryRow,
              { borderTopColor: colors.borderLight },
            ]}
          >
            <View style={diaryStyles.macroPillsRow}>
              <View
                style={[
                  diaryStyles.macroPill,
                  diaryStyles.macroPillLarge,
                  { backgroundColor: colors.proteinBg },
                ]}
              >
                <Text style={[diaryStyles.macroPillText, { color: colors.protein }]}>
                  {adjProtein}g Đạm
                </Text>
              </View>
              <View
                style={[
                  diaryStyles.macroPill,
                  diaryStyles.macroPillLarge,
                  { backgroundColor: colors.carbsBg },
                ]}
              >
                <Text style={[diaryStyles.macroPillText, { color: colors.carbs }]}>
                  {adjCarbs}g Carb
                </Text>
              </View>
              <View
                style={[
                  diaryStyles.macroPill,
                  diaryStyles.macroPillLarge,
                  { backgroundColor: colors.fatBg },
                ]}
              >
                <Text style={[diaryStyles.macroPillText, { color: colors.fat }]}>
                  {adjFat}g Béo
                </Text>
              </View>
            </View>
          </View>

          <View
            style={[
              diaryStyles.exerciseFooter,
              diaryStyles.exerciseFooterSpaced,
              { backgroundColor: colors.successBg },
            ]}
          >
            <Ionicons name="fitness-outline" size={16} color={colors.success} />
            <Text style={[diaryStyles.exerciseText, { color: colors.success }]}>
              Cần {runningMins} phút chạy bộ để tiêu hao {adjKcal} kcal này
            </Text>
          </View>

          <TouchableOpacity
            style={[
              commonStyles.btnPrimary,
              { backgroundColor: colors.surfaceInverse },
            ]}
            onPress={onClose}
            activeOpacity={0.8}
          >
            <Text
              style={[commonStyles.btnPrimaryText, { color: colors.textInverse }]}
            >
              Đóng
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
