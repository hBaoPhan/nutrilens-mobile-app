import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { evaluateClinicalFoodWarnings } from '../../utils/clinicalHealth';
import { summarizeScanResult } from '../../utils/scannerResultFormatter';
import { FoodIconBadge } from '../common/FoodIconBadge';
import { scannerStyles } from '../../styles/scanner.styles';

const PORTION_OPTIONS = [0.5, 0.75, 1.0, 1.5, 2.0];
const MEAL_TYPES = [
  { id: 'BREAKFAST', label: 'Bữa Sáng' },
  { id: 'LUNCH', label: 'Bữa Trưa' },
  { id: 'DINNER', label: 'Bữa Tối' },
];

const AR_SOURCE_BADGE_MAP = {
  AR_LIDAR_DEPTH: {
    label: 'AR LiDAR 3D',
    badgeStyle: 'arSourceBadgeLidar',
    textStyle: 'arSourceBadgeTextLidar',
  },
  AR_CORE_DEPTH: {
    label: 'AR Depth 3D',
    badgeStyle: 'arSourceBadgeLidar',
    textStyle: 'arSourceBadgeTextLidar',
  },
  AR_PLANE_DEPTH_ANYTHING: {
    label: 'AR Depth AI',
    badgeStyle: 'arSourceBadgeDepthAi',
    textStyle: 'arSourceBadgeTextDepthAi',
  },
  AR_PLANE_GEOMETRIC: {
    label: 'AR Mặt phẳng 3D',
    badgeStyle: 'arSourceBadgePlane',
    textStyle: 'arSourceBadgeTextPlane',
  },
  CATALOG_DEFAULT: {
    label: 'Chế độ 2D',
    badgeStyle: 'arSourceBadge2d',
    textStyle: 'arSourceBadgeText2d',
  },
};

export function ScanResultSheet({
  analysisResult,
  avgConfidence = 0.92,
  arMeasurementSummary = null,
  measurementByCode = null,
  recognitionEngine = null,
  aiClinicalSignals = null,
  onDeepAiRescan = null,
  isDeepRescanning = false,
  healthConditions = '',
  allergies = '',
  todaySummary = null,
  onSaveMeal,
  onCancel,
  isSaving = false,
}) {
  const { colors } = useTheme();
  const [portion, setPortion] = useState(1.0);
  const [removedAllergenKeys, setRemovedAllergenKeys] = useState([]);
  const [selectedMealType, setSelectedMealType] = useState(() => {
    const hour = new Date().getHours();
    if (hour < 10) return 'BREAKFAST';
    if (hour < 15) return 'LUNCH';
    return 'DINNER';
  });

  const components = analysisResult?.components || [];

  const scanSummary = useMemo(
    () => summarizeScanResult(analysisResult),
    [analysisResult]
  );

  const toggleRemovedAllergen = (alertKey) => {
    setRemovedAllergenKeys((prev) =>
      prev.includes(alertKey)
        ? prev.filter((k) => k !== alertKey)
        : [...prev, alertKey]
    );
  };

  const clinicalAlerts = useMemo(() => {
    const codes = components.map((c) => c.foodCode).filter(Boolean);
    return evaluateClinicalFoodWarnings(
      codes,
      healthConditions,
      allergies,
      aiClinicalSignals,
      {
        serverEvaluation: analysisResult?.clinicalEvaluation || null,
        components,
        portion,
        removedAllergenKeys,
        todaySummary,
      }
    );
  }, [
    components,
    healthConditions,
    allergies,
    aiClinicalSignals,
    analysisResult,
    portion,
    removedAllergenKeys,
    todaySummary,
  ]);

  if (!analysisResult) return null;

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

  const confidencePercent = Math.round((avgConfidence || 0.92) * 100);
  const arBadgeConfig = arMeasurementSummary?.primarySource
    ? AR_SOURCE_BADGE_MAP[arMeasurementSummary.primarySource] || null
    : null;
  const hasExternalDish = components.some(
    (c) =>
      c.externalDish ||
      c.recognitionSource === 'GEMINI_EXTERNAL' ||
      String(c.foodCode || '').startsWith('CUSTOM_') ||
      String(c.foodCode || '').startsWith('AI_')
  );
  const isGeminiVision =
    recognitionEngine === 'GEMINI_VISION_FALLBACK' || hasExternalDish;

  const commitSaveMeal = () => {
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
      items: components.map((comp) => {
        const isExt = Boolean(
          comp.externalDish ||
            comp.recognitionSource === 'GEMINI_EXTERNAL' ||
            String(comp.foodCode || '').startsWith('CUSTOM_') ||
            String(comp.foodCode || '').startsWith('AI_')
        );
        return {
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
          confidenceScore: avgConfidence || 0.92,
          recognitionSource:
            comp.recognitionSource || (isExt ? 'GEMINI_EXTERNAL' : 'YOLO_CATALOG'),
          aiEstimated: isExt,
        };
      }),
    };

    onSaveMeal(mealPayload);
  };

  const handleSave = () => {
    if (clinicalAlerts.requiresSafetyConfirmation) {
      const criticalLines = (clinicalAlerts.alerts || [])
        .filter((a) => a.category === 'ALLERGY' && !a.dismissedByRemoval)
        .map((a) => `• ${a.message || a.title}`)
        .join('\n');

      Alert.alert(
        'Xác nhận an toàn dị ứng',
        `Bữa ăn này có cảnh báo dị ứng mức nặng trong hồ sơ của bạn:\n\n${criticalLines}\n\nBạn có chắc chắn muốn lưu bữa ăn này vào nhật ký không?`,
        [
          { text: 'Hủy — Không ăn món này', style: 'cancel' },
          {
            text: 'Tôi đã kiểm tra, vẫn lưu',
            style: 'destructive',
            onPress: commitSaveMeal,
          },
        ]
      );
      return;
    }
    commitSaveMeal();
  };

  return (
    <View
      style={[
        scannerStyles.sheetContainer,
        { backgroundColor: colors.card, borderTopWidth: 1, borderColor: colors.border },
      ]}
      testID="scan-result-sheet"
      onStartShouldSetResponder={() => true}
    >
      <View
        style={[scannerStyles.sheetDragHandle, { backgroundColor: colors.border }]}
      />

      <View style={scannerStyles.sheetHeader}>
        <View style={scannerStyles.sheetHeaderTitleCol}>
          <Text
            testID="scan-sheet-title"
            style={[scannerStyles.sheetTitle, { color: colors.text }]}
            numberOfLines={2}
          >
            {scanSummary.title}
          </Text>
          <View style={scannerStyles.sheetMetaBadgesRow}>
            {scanSummary.foodTypeBadgeLabel ? (
              <View
                testID="scan-food-type-badge"
                style={scannerStyles.foodTypeBadge}
              >
                <Text style={scannerStyles.foodTypeBadgeText}>
                  {scanSummary.foodTypeBadgeLabel}
                </Text>
              </View>
            ) : null}
            <View style={scannerStyles.confidenceBadge}>
              <Text style={scannerStyles.confidenceText}>
                Độ chuẩn xác {confidencePercent}%
              </Text>
            </View>
            {arBadgeConfig ? (
              <View
                testID="scan-ar-source-badge"
                style={[
                  scannerStyles.arSourceBadge,
                  scannerStyles[arBadgeConfig.badgeStyle],
                ]}
              >
                <Text style={scannerStyles[arBadgeConfig.textStyle]}>
                  {arBadgeConfig.label}
                </Text>
              </View>
            ) : null}
            {isGeminiVision ? (
              <View
                testID="scan-recognition-badge"
                style={scannerStyles.aiVisionBadge}
              >
                <Text style={scannerStyles.aiVisionBadgeText}>
                  {hasExternalDish ? '✨ AI Vision • Ước lượng' : '✨ AI Vision'}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      <ScrollView
        style={scannerStyles.sheetScrollArea}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
      >
        {/* Clinical Allergy / Condition Warning Banner */}
        {(clinicalAlerts.alerts?.length > 0 || clinicalAlerts.warnings.length > 0) && (
          <View
            testID="scan-clinical-warning-banner"
            style={[
              scannerStyles.warningBox,
              clinicalAlerts.hasCriticalAllergy && scannerStyles.warningBoxCritical,
            ]}
          >
            <View style={scannerStyles.warningHeaderRow}>
              <Ionicons
                name={clinicalAlerts.hasCriticalAllergy ? 'alert-circle' : 'warning'}
                size={15}
                color={clinicalAlerts.hasCriticalAllergy ? colors.danger : colors.warning}
              />
              <Text
                style={[
                  scannerStyles.warningTitle,
                  clinicalAlerts.hasCriticalAllergy && scannerStyles.warningTitleCritical,
                ]}
              >
                {clinicalAlerts.hasCriticalAllergy
                  ? 'CẢNH BÁO DỊ ỨNG KHẨN CẤP'
                  : 'LƯU Ý LÂM SÀNG THEO HỒ SƠ SỨC KHỎE'}
              </Text>
            </View>
            {(clinicalAlerts.alerts || []).map((alert, idx) => {
              const presenceLabel = alert.dismissedByRemoval
                ? 'Đã bỏ thành phần'
                : alert.presenceType === 'HIDDEN_SAUCE'
                  ? 'Dị ứng ẩn'
                  : alert.presenceType === 'MAY_CONTAIN'
                    ? 'Có thể chứa'
                    : alert.category === 'ALLERGY'
                      ? 'Thành phần chính'
                      : alert.severity === 'HIGH'
                        ? 'Vượt ngưỡng'
                        : 'Lưu ý';
              const alertKey = alert.alertKey || `${alert.triggerFoodCode || 'MEAL'}|${alert.code}`;

              return (
                <View
                  key={`${alertKey}-${idx}`}
                  style={[
                    scannerStyles.warningAlertCard,
                    alert.severity === 'CRITICAL' && scannerStyles.warningAlertCardCritical,
                    alert.dismissedByRemoval && scannerStyles.warningAlertCardDismissed,
                  ]}
                >
                  <View style={scannerStyles.warningAlertHeader}>
                    <Text style={scannerStyles.warningAlertTitle}>
                      {alert.title || alert.code}
                    </Text>
                    <View
                      style={[
                        scannerStyles.warningPresenceChip,
                        alert.presenceType === 'HIDDEN_SAUCE' &&
                          scannerStyles.warningPresenceChipHidden,
                        alert.presenceType === 'MAY_CONTAIN' &&
                          scannerStyles.warningPresenceChipMay,
                        alert.dismissedByRemoval && scannerStyles.warningPresenceChipDone,
                      ]}
                    >
                      <Text
                        style={[
                          scannerStyles.warningPresenceText,
                          alert.presenceType === 'MAY_CONTAIN' &&
                            scannerStyles.warningPresenceTextMay,
                          alert.dismissedByRemoval && scannerStyles.warningPresenceTextDone,
                        ]}
                      >
                        {presenceLabel}
                      </Text>
                    </View>
                  </View>

                  <Text style={scannerStyles.warningLine}>
                    {alert.message}
                  </Text>

                  {alert.metricSummary ? (
                    <Text style={scannerStyles.warningMetricText}>
                      {alert.metricSummary}
                    </Text>
                  ) : null}

                  {alert.category === 'ALLERGY' && alert.removable ? (
                    <TouchableOpacity
                      testID={`btn-toggle-removed-${alert.triggerFoodCode || 'MEAL'}-${alert.code}`}
                      style={[
                        scannerStyles.warningRemoveToggleBtn,
                        alert.dismissedByRemoval &&
                          scannerStyles.warningRemoveToggleBtnActive,
                      ]}
                      onPress={() => toggleRemovedAllergen(alertKey)}
                      activeOpacity={0.75}
                    >
                      <Text
                        style={[
                          scannerStyles.warningRemoveToggleText,
                          alert.dismissedByRemoval &&
                            scannerStyles.warningRemoveToggleTextActive,
                        ]}
                      >
                        {alert.dismissedByRemoval
                          ? '✓ Đã xác nhận bỏ thành phần gây dị ứng'
                          : 'Tôi đã bỏ thành phần này'}
                      </Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              );
            })}
          </View>
        )}

        {/* Total Summary Banner */}
        <View
          style={[
            scannerStyles.totalSummaryBanner,
            { backgroundColor: colors.cardMuted, borderColor: colors.border },
          ]}
        >
          <View style={scannerStyles.totalSummaryCol}>
            <Text style={[scannerStyles.totalSummaryLabel, { color: colors.textMuted }]}>
              Năng Lượng
            </Text>
            <Text
              testID="scan-total-kcal"
              style={[scannerStyles.totalSummaryVal, { color: colors.primary }]}
            >
              {adjKcal} kcal
            </Text>
          </View>
          <View style={scannerStyles.totalSummaryCol}>
            <Text style={[scannerStyles.totalSummaryLabel, { color: colors.textMuted }]}>
              Khối Lượng
            </Text>
            <Text style={[scannerStyles.totalSummaryVal, { color: colors.text }]}>
              {adjWeight}g
            </Text>
          </View>
          <View style={scannerStyles.totalSummaryCol}>
            <Text style={[scannerStyles.totalSummaryLabel, { color: colors.textMuted }]}>
              Thể Tích
            </Text>
            <Text style={[scannerStyles.totalSummaryVal, { color: colors.water }]}>
              {adjVolume} cm³
            </Text>
          </View>
          <View style={scannerStyles.totalSummaryCol}>
            <Text style={[scannerStyles.totalSummaryLabel, { color: colors.textMuted }]}>
              Chạy Bộ
            </Text>
            <Text style={[scannerStyles.totalSummaryVal, { color: colors.success }]}>
              {runningMins}p
            </Text>
          </View>
        </View>

        {/* Grouped Vertical Stacked Components Breakdown (Unity c867d5a) */}
        <View style={scannerStyles.groupedListContainer}>
          {scanSummary.groupedComponents.map((c) => {
            const itemWeight = Math.round((c.estimatedWeightGrams || 100) * portion);
            const itemKcal = Math.round((c.caloriesKcal || 100) * portion);
            const itemP = Math.round((c.proteinGrams || 5) * portion);
            const itemC = Math.round((c.carbGrams || 15) * portion);
            const itemF = Math.round((c.fatGrams || 5) * portion);

            const arMetric = measurementByCode?.[c.foodCode] || null;
            const hasArDimensions =
              arMetric &&
              (arMetric.footprintAreaCm2 > 0 || arMetric.estimatedHeightCm > 0);

            return (
              <View
                key={c.foodCode}
                testID={`scan-grouped-item-${c.foodCode}`}
                style={scannerStyles.compItemRow}
              >
                <View style={scannerStyles.compLeft}>
                  <FoodIconBadge
                    iconType={c.iconType}
                    iconBgColor={c.iconBgColor}
                    iconColor={c.iconColor}
                    emoji={c.emoji}
                    size={38}
                  />
                  <View style={scannerStyles.compInfoCol}>
                    <View style={scannerStyles.compNameRow}>
                      <Text style={scannerStyles.compTitle} numberOfLines={1}>
                        {c.displayName}
                      </Text>
                      {c.count > 1 ? (
                        <View style={scannerStyles.compCountPill}>
                          <Text style={scannerStyles.compCountPillText}>
                            x{c.count}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={scannerStyles.compSub}>
                      {itemWeight}g • Đạm {itemP}g | Carb {itemC}g | Béo {itemF}g
                    </Text>
                    {hasArDimensions ? (
                      <Text style={scannerStyles.compArMeta}>
                        {arMetric.footprintAreaCm2 > 0
                          ? `Diện tích ${Math.round(arMetric.footprintAreaCm2)} cm²`
                          : ''}
                        {arMetric.footprintAreaCm2 > 0 && arMetric.estimatedHeightCm > 0
                          ? ' • '
                          : ''}
                        {arMetric.estimatedHeightCm > 0
                          ? `Cao ~${arMetric.estimatedHeightCm.toFixed(1)} cm`
                          : ''}
                      </Text>
                    ) : null}
                  </View>
                </View>
                <Text style={scannerStyles.compKcalText}>{itemKcal} kcal</Text>
              </View>
            );
          })}
        </View>

        {onDeepAiRescan && !isGeminiVision ? (
          <TouchableOpacity
            testID="scan-btn-deep-ai"
            style={scannerStyles.deepAiRescanBtn}
            onPress={onDeepAiRescan}
            activeOpacity={0.75}
            disabled={isSaving || isDeepRescanning}
          >
            {isDeepRescanning ? (
              <ActivityIndicator color="#6D28D9" size="small" />
            ) : (
              <Text style={scannerStyles.deepAiRescanBtnText}>
                ✨ Sai tên món? Phân tích sâu bằng AI Vision
              </Text>
            )}
          </TouchableOpacity>
        ) : null}

        {/* Portion Selector */}
        <Text style={scannerStyles.sheetSubHeading}>
          Khẩu phần: {Math.round(portion * 100)}%
        </Text>
        <View style={scannerStyles.mealSelectorRow}>
          {PORTION_OPTIONS.map((ratio) => {
            const isActive = portion === ratio;
            return (
              <TouchableOpacity
                key={ratio}
                testID={`scan-portion-${Math.round(ratio * 100)}`}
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
        <Text style={[scannerStyles.sheetSubHeading, { color: colors.text }]}>
          Ghi nhận vào bữa:
        </Text>
        <View style={scannerStyles.mealSelectorRow}>
          {MEAL_TYPES.map((meal) => {
            const isActive = selectedMealType === meal.id;
            return (
              <TouchableOpacity
                key={meal.id}
                testID={`scan-meal-type-${meal.id}`}
                style={[
                  scannerStyles.mealSelectBtn,
                  { backgroundColor: colors.cardMuted },
                  isActive && { backgroundColor: colors.primary },
                ]}
                onPress={() => setSelectedMealType(meal.id)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    scannerStyles.mealSelectBtnText,
                    { color: isActive ? colors.textWhite : colors.textMuted },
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
          testID="scan-btn-cancel"
          style={[
            scannerStyles.sheetCancelBtn,
            { backgroundColor: colors.cardMuted },
          ]}
          onPress={onCancel}
          activeOpacity={0.7}
          disabled={isSaving}
        >
          <Text
            style={[
              scannerStyles.sheetCancelBtnText,
              { color: colors.textSecondary },
            ]}
          >
            Quét Lại
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          testID="scan-btn-save"
          style={[
            scannerStyles.sheetSaveBtn,
            {
              backgroundColor: clinicalAlerts.requiresSafetyConfirmation
                ? colors.danger
                : colors.success,
            },
          ]}
          onPress={handleSave}
          activeOpacity={0.8}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={scannerStyles.sheetSaveBtnText}>
              {clinicalAlerts.requiresSafetyConfirmation
                ? 'Xác Nhận & Lưu Bữa Ăn'
                : '✓ Lưu Vào Nhật Ký'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}
