import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { diaryStyles } from '../../styles/diary.styles';
import { commonStyles } from '../../styles/common.styles';
import { COLORS } from '../../styles/theme';

const PORTION_OPTIONS = [0.5, 0.75, 1.0, 1.5, 2.0];

export function FoodDetailModal({ visible, foodItem, onClose }) {
  const [portion, setPortion] = useState(1.0);

  if (!foodItem) return null;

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
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={diaryStyles.modalBackdrop}>
        <View style={diaryStyles.modalContent}>
          <Text style={diaryStyles.modalHeroEmoji}>
            {foodItem.emoji || '🍲'}
          </Text>
          <Text style={diaryStyles.modalTitle}>
            {foodItem.foodName || foodItem.name || foodItem.displayName}
          </Text>
          <Text style={diaryStyles.modalSubtitle}>
            {adjKcal} kcal • {adjWeight}g • {adjVolume} cm³
          </Text>

          {/* Portion Selector */}
          <View style={diaryStyles.portionSliderContainer}>
            <View style={diaryStyles.portionLabelRow}>
              <Text style={diaryStyles.portionLabel}>Điều chỉnh khẩu phần</Text>
              <Text style={diaryStyles.portionValue}>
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
                      isActive && diaryStyles.portionBtnActive,
                    ]}
                    onPress={() => setPortion(ratio)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        diaryStyles.portionBtnText,
                        isActive && diaryStyles.portionBtnTextActive,
                      ]}
                    >
                      {Math.round(ratio * 100)}%
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Macros Distribution */}
          <View style={diaryStyles.cardSummaryRow}>
            <View style={diaryStyles.macroPillsRow}>
              <View
                style={[
                  diaryStyles.macroPill,
                  { backgroundColor: COLORS.proteinBg, paddingVertical: 6, paddingHorizontal: 12 },
                ]}
              >
                <Text style={[diaryStyles.macroPillText, { color: COLORS.protein, fontSize: 13 }]}>
                  {adjProtein}g Đạm
                </Text>
              </View>
              <View
                style={[
                  diaryStyles.macroPill,
                  { backgroundColor: COLORS.carbsBg, paddingVertical: 6, paddingHorizontal: 12 },
                ]}
              >
                <Text style={[diaryStyles.macroPillText, { color: COLORS.carbs, fontSize: 13 }]}>
                  {adjCarbs}g Carb
                </Text>
              </View>
              <View
                style={[
                  diaryStyles.macroPill,
                  { backgroundColor: COLORS.fatBg, paddingVertical: 6, paddingHorizontal: 12 },
                ]}
              >
                <Text style={[diaryStyles.macroPillText, { color: COLORS.fat, fontSize: 13 }]}>
                  {adjFat}g Béo
                </Text>
              </View>
            </View>
          </View>

          {/* Burn Exercise Info */}
          <View style={[diaryStyles.exerciseFooter, { marginVertical: 16 }]}>
            <Text style={diaryStyles.exerciseText}>
              🔥 Cần 🏃 {runningMins} phút chạy bộ để tiêu hao {adjKcal} kcal này
            </Text>
          </View>

          {/* Close Button */}
          <TouchableOpacity
            style={commonStyles.btnPrimary}
            onPress={onClose}
            activeOpacity={0.8}
          >
            <Text style={commonStyles.btnPrimaryText}>Đóng</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
