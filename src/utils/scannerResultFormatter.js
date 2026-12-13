import { findFoodByCode } from '../constants/foodsData';

const GENERIC_TITLE_PREFIXES = [
  'phân tích tổng hợp khẩu phần ar',
  'phân tích dinh dưỡng',
];

function isGenericSummaryTitle(title) {
  if (!title || typeof title !== 'string') return true;
  const normalized = title.trim().toLowerCase();
  if (!normalized) return true;
  return GENERIC_TITLE_PREFIXES.some((prefix) => normalized.startsWith(prefix));
}

export function groupScanComponents(components = []) {
  if (!Array.isArray(components) || components.length === 0) return [];

  const map = new Map();

  components.forEach((comp) => {
    if (!comp) return;
    const rawCode = String(comp.foodCode || comp.displayName || 'UNKNOWN')
      .trim()
      .toUpperCase();
    const matched = findFoodByCode(comp.foodCode);

    const existing = map.get(rawCode);
    const weight = Number(comp.estimatedWeightGrams) || 0;
    const volume = Number(comp.effectiveVolumeCm3) || 0;
    const kcal = Number(comp.caloriesKcal) || 0;
    const protein = Number(comp.proteinGrams) || 0;
    const carbs = Number(comp.carbGrams) || 0;
    const fat = Number(comp.fatGrams) || 0;

    if (existing) {
      existing.count += 1;
      existing.estimatedWeightGrams += weight;
      existing.effectiveVolumeCm3 += volume;
      existing.caloriesKcal += kcal;
      existing.proteinGrams += protein;
      existing.carbGrams += carbs;
      existing.fatGrams += fat;
    } else {
      map.set(rawCode, {
        foodCode: comp.foodCode || rawCode,
        displayName: comp.displayName || matched?.name || rawCode,
        emoji: comp.emoji || matched?.emoji || '🍽️',
        foodType: comp.foodType || matched?.foodType || 'COMPOSITE_DISH',
        iconType: comp.iconType || matched?.iconType || null,
        iconBgColor: comp.iconBgColor || matched?.iconBgColor || null,
        iconColor: comp.iconColor || matched?.iconColor || null,
        count: 1,
        estimatedWeightGrams: weight,
        effectiveVolumeCm3: volume,
        caloriesKcal: kcal,
        proteinGrams: protein,
        carbGrams: carbs,
        fatGrams: fat,
      });
    }
  });

  return Array.from(map.values()).map((item) => ({
    ...item,
    estimatedWeightGrams: Math.round(item.estimatedWeightGrams * 10) / 10,
    effectiveVolumeCm3: Math.round(item.effectiveVolumeCm3 * 10) / 10,
    caloriesKcal: Math.round(item.caloriesKcal * 10) / 10,
    proteinGrams: Math.round(item.proteinGrams * 10) / 10,
    carbGrams: Math.round(item.carbGrams * 10) / 10,
    fatGrams: Math.round(item.fatGrams * 10) / 10,
  }));
}

export function summarizeScanResult(analysisResult) {
  const rawComponents = analysisResult?.components || [];
  const groupedComponents = groupScanComponents(rawComponents);
  const uniqueCount = groupedComponents.length;
  const isSingleFoodType = uniqueCount === 1;

  let title = '🍽️ Kết Quả Phân Tích AR';
  let foodTypeBadgeLabel = null;

  if (isSingleFoodType) {
    const single = groupedComponents[0];
    title =
      single.count > 1
        ? `${single.emoji} ${single.count}x ${single.displayName}`
        : `${single.emoji} ${single.displayName}`;
    foodTypeBadgeLabel =
      String(single.foodType || '').toUpperCase() === 'RAW_INGREDIENT'
        ? 'Nguyên liệu đơn'
        : 'Món phức hợp';
  } else if (
    analysisResult?.summaryTitle &&
    !isGenericSummaryTitle(analysisResult.summaryTitle)
  ) {
    title = analysisResult.summaryTitle.trim();
  } else if (uniqueCount > 1) {
    title = `🥗 Đĩa Ăn Đa Thành Phần (${uniqueCount} loại)`;
  }

  return {
    title,
    groupedComponents,
    isSingleFoodType,
    foodTypeBadgeLabel,
    uniqueCount,
    totalItemsCount: rawComponents.length,
  };
}
