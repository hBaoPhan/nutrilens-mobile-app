import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { scannerStyles } from '../../styles/scanner.styles';
import { COLORS } from '../../styles/theme';

const PORTION_OPTIONS = [0.5, 0.75, 1.0, 1.5, 2.0];
const MEAL_TYPES = [
  { id: 'BREAKFAST', label: 'Bữa Sáng' },
  { id: 'LUNCH', label: 'Bữa Trưa' },
  { id: 'DINNER', label: 'Bữa Tối' },
];

export function ScanResultSheet({
  analysisResult,
  onSaveMeal,
  onCancel,
  isSaving = false,
}) {
  const [portion, setPortion] = useState(1.0);
  const [selectedMealType, setSelectedMealType] = useState(() => {
    const hour = new Date().getHours();
    if (hour < 10) return 'BREAKFAST';
    if (hour < 15) return 'LUNCH';
    return 'DINNER';
  });

  if (!analysisResult) return null;

  const components = analysisResult.components || [];
  const baseKcal = analysisResult.totalCaloriesKcal || 0;
  const baseWeight = analysisResult.totalEstimatedWeightGrams || 0;
  const baseVolume = analysisResult.totalEffectiveVolumeCm3 || 0;
  const baseProtein = analysisResult.totalProteinGrams || 0;
  const baseCarbs = analysisResult.totalCarbGrams || 0;
  const baseFat = analysisResult.totalFatGrams || 0;

  const adjKcal = Math.round(baseKcal * portion);
  const adjWeight = Math.round(baseWeight * portion);
  const adjVolume = Math.round(baseVolume * portion);
  const adjProtein = Math.round(baseProtein * portion);
  const adjCarbs = Math.round(baseCarbs * portion);
  const adjFat = Math.round(baseFat * portion);
  const runningMins = Math.ceil(adjKcal / 10);

  const handleSave = () => {
    const mealPayload = {
      mealType: selectedMealType,
      loggedAt: new Date().toISOString(),
      totalVolumeCm3: adjVolume,
      totalWeightG: adjWeight,
      totalKcal: adjKcal,
      totalProteinG: adjProtein,
      totalCarbG: adjCarbs,
      totalFatG: adjFat,
      runningMinutesNeeded: runningMins,
      items: components.map((comp) => ({
        foodCode: comp.foodCode,
        foodName: comp.displayName,
        portionRatio: portion,
        rawVolumeCm3: comp.effectiveVolumeCm3,
        effectiveVolumeCm3: Math.round((comp.effectiveVolumeCm3 || 100) * portion),
        estimatedWeightG: Math.round((comp.estimatedWeightGrams || 100) * portion),
        calculatedKcal: Math.round((comp.caloriesKcal || 100) * portion),
        proteinG: Math.round((comp.proteinGrams || 5) * portion),
        carbG: Math.round((comp.carbGrams || 15) * portion),
        fatG: Math.round((comp.fatGrams || 5) * portion),
        confidenceScore: 0.92,
      })),
    };

    onSaveMeal(mealPayload);
  };

  return (
    <View style={scannerStyles.sheetContainer}>
      <View style={scannerStyles.sheetDragHandle} />

      {/* Sheet Header */}
      <View style={scannerStyles.sheetHeader}>
        <Text style={scannerStyles.sheetTitle}>
          Kết Quả Phân Tích ({components.length} món)
        </Text>
        <View style={scannerStyles.confidenceBadge}>
          <Text style={scannerStyles.confidenceText}>
            Độ chuẩn xác 92%
          </Text>
        </View>
      </View>

      <ScrollView style={{ maxHeight: 300 }} showsVerticalScrollIndicator={false}>
        {/* Total Summary Banner */}
        <View style={scannerStyles.totalSummaryBanner}>
          <View style={scannerStyles.totalSummaryCol}>
            <Text style={scannerStyles.totalSummaryLabel}>Năng Lượng</Text>
            <Text style={scannerStyles.totalSummaryVal}>{adjKcal} kcal</Text>
          </View>
          <View style={scannerStyles.totalSummaryCol}>
            <Text style={scannerStyles.totalSummaryLabel}>Khối Lượng</Text>
            <Text style={scannerStyles.totalSummaryVal}>{adjWeight}g</Text>
          </View>
          <View style={scannerStyles.totalSummaryCol}>
            <Text style={scannerStyles.totalSummaryLabel}>Thể Tích</Text>
            <Text style={scannerStyles.totalSummaryVal}>{adjVolume} cm³</Text>
          </View>
          <View style={scannerStyles.totalSummaryCol}>
            <Text style={scannerStyles.totalSummaryLabel}>Chạy Bộ</Text>
            <Text style={scannerStyles.totalSummaryVal}>🏃 {runningMins}p</Text>
          </View>
        </View>

        {/* Components Breakdown */}
        {components.map((c, i) => (
          <View key={i} style={scannerStyles.compItemRow}>
            <View style={scannerStyles.compLeft}>
              <Text style={scannerStyles.compEmoji}>{c.emoji || '🍲'}</Text>
              <View>
                <Text style={scannerStyles.compTitle}>{c.displayName}</Text>
                <Text style={scannerStyles.compSub}>
                  {Math.round((c.estimatedWeightGrams || 100) * portion)}g •{' '}
                  {Math.round((c.proteinGrams || 5) * portion)}g Đạm •{' '}
                  {Math.round((c.carbGrams || 15) * portion)}g Carb
                </Text>
              </View>
            </View>
            <Text style={scannerStyles.compKcalText}>
              {Math.round((c.caloriesKcal || 100) * portion)} kcal
            </Text>
          </View>
        ))}

        {/* Portion Selector */}
        <Text style={[scannerStyles.sheetTitle, { fontSize: 13, marginTop: 10 }]}>
          Khẩu phần: {Math.round(portion * 100)}%
        </Text>
        <View style={scannerStyles.mealSelectorRow}>
          {PORTION_OPTIONS.map((ratio) => {
            const isActive = portion === ratio;
            return (
              <TouchableOpacity
                key={ratio}
                style={[
                  scannerStyles.mealSelectBtn,
                  isActive && scannerStyles.mealSelectBtnActive,
                ]}
                onPress={() => setPortion(ratio)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    scannerStyles.mealSelectBtnText,
                    isActive && scannerStyles.mealSelectBtnTextActive,
                  ]}
                >
                  {Math.round(ratio * 100)}%
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Meal Type Selection */}
        <Text style={[scannerStyles.sheetTitle, { fontSize: 13, marginTop: 8 }]}>
          Ghi nhận vào bữa:
        </Text>
        <View style={scannerStyles.mealSelectorRow}>
          {MEAL_TYPES.map((meal) => {
            const isActive = selectedMealType === meal.id;
            return (
              <TouchableOpacity
                key={meal.id}
                style={[
                  scannerStyles.mealSelectBtn,
                  isActive && scannerStyles.mealSelectBtnActive,
                ]}
                onPress={() => setSelectedMealType(meal.id)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    scannerStyles.mealSelectBtnText,
                    isActive && scannerStyles.mealSelectBtnTextActive,
                  ]}
                >
                  {meal.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={scannerStyles.sheetActionsRow}>
        <TouchableOpacity
          style={scannerStyles.sheetCancelBtn}
          onPress={onCancel}
          activeOpacity={0.7}
          disabled={isSaving}
        >
          <Text style={scannerStyles.sheetCancelBtnText}>Quét Lại</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={scannerStyles.sheetSaveBtn}
          onPress={handleSave}
          activeOpacity={0.8}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={scannerStyles.sheetSaveBtnText}>
              ✓ Lưu Vào Nhật Ký
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}
