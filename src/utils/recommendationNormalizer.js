import { FOODS_DATABASE, findFoodByCode } from '../constants/foodsData';
import { evaluateClinicalFoodWarnings } from './clinicalHealth';
import { formatAssistantPlainText } from './chatFormatter';

const MEAL_TYPE_VN = {
  BREAKFAST: 'Bữa Sáng',
  LUNCH: 'Bữa Trưa',
  DINNER: 'Bữa Tối',
  SNACK: 'Bữa Phụ',
};

export function formatMealTypeVn(rawMealType) {
  if (!rawMealType) return 'Bữa Ăn Tiếp Theo';
  const trimmed = String(rawMealType).trim();
  const mapped = MEAL_TYPE_VN[trimmed.toUpperCase()];
  return mapped || trimmed;
}

function findMatchingCandidate(candidateDishes, foodCode, dishName) {
  if (!Array.isArray(candidateDishes) || candidateDishes.length === 0) return null;
  if (foodCode) {
    const byCode = candidateDishes.find(
      (c) => c && c.foodCode && c.foodCode.toUpperCase() === String(foodCode).trim().toUpperCase()
    );
    if (byCode) return byCode;
  }
  if (dishName) {
    const targetName = String(dishName).trim().toLowerCase();
    const byName = candidateDishes.find(
      (c) => c && c.displayName && c.displayName.trim().toLowerCase() === targetName
    );
    if (byName) return byName;
  }
  return null;
}

function findLocalFoodMatch(foodCode, dishName, catalog = FOODS_DATABASE) {
  if (foodCode) {
    const byCode = findFoodByCode(foodCode, catalog);
    if (byCode) return byCode;
  }
  if (dishName) {
    const targetName = String(dishName).trim().toLowerCase();
    return (
      catalog.find((f) => f && f.name && f.name.trim().toLowerCase() === targetName) ||
      null
    );
  }
  return null;
}

/**
 * Mirrors Unity ARNutriLensSceneManager.NormalizeMealRecommendation (commit 737f1b3).
 * Aligns recommendation-service's MealRecommendationResponseDTO with the UI model
 * while maintaining full backward compatibility with legacy recommendedDishes payloads.
 */
export function normalizeMealRecommendation(raw, catalog = FOODS_DATABASE) {
  if (!raw || typeof raw !== 'object') return null;

  const targetMealType = formatMealTypeVn(raw.targetMealType || raw.currentMealType);
  const aiReasoningSummary = formatAssistantPlainText(
    raw.aiReasoningSummary || raw.aiAdvice || ''
  );
  const fitnessGoal = String(raw.fitnessGoal || raw.healthGoal || '').trim();
  const dailyCalorieGoal = Math.round(
    Number(raw.dailyCalorieGoal || raw.targetDailyKcal || 0)
  );
  const todayConsumedKcal = Math.round(
    Number(raw.todayConsumedKcal || raw.consumedTodayKcal || 0)
  );
  const remainingKcalToday = Math.round(
    Number(raw.remainingKcalToday ?? raw.remainingTodayKcal ?? 0)
  );
  const modelSource = String(
    raw.recommendationSource || raw.modelSource || ''
  ).trim();
  const recommendationType = String(
    raw.recommendationType || 'SINGLE_DISH'
  ).trim().toUpperCase();
  const clinicalWarnings = Array.isArray(raw.clinicalWarnings)
    ? raw.clinicalWarnings.map((w) => formatAssistantPlainText(w || '')).filter(Boolean)
    : [];

  const normalizeDishItem = (item) => {
    if (!item || typeof item !== 'object') return null;
    const dbMatch = findLocalFoodMatch(item.foodCode, item.displayName, catalog);
    return {
      foodCode: item.foodCode || dbMatch?.foodCode || '',
      displayName: formatAssistantPlainText(
        item.displayName || dbMatch?.name || item.foodCode || ''
      ),
      category: item.category || dbMatch?.category || '',
      emoji: item.emoji || dbMatch?.emoji || '🍲',
      iconType: item.iconType || dbMatch?.iconType || 'salad',
      iconBgColor: item.iconBgColor || dbMatch?.iconBgColor || '#E0F2F1',
      iconColor: item.iconColor || dbMatch?.iconColor || '#0D9488',
      suggestedWeightG: Math.round(Number(item.suggestedWeightG || dbMatch?.weightG || 200)),
      suggestedVolumeCm3: Math.round(Number(item.suggestedVolumeCm3 || dbMatch?.volumeCm3 || 200)),
      estimatedKcal: Math.round(Number(item.estimatedKcal || item.kcal || dbMatch?.kcal || 0)),
      proteinG: Math.round(Number(item.proteinG ?? dbMatch?.proteinG ?? 0) * 10) / 10,
      carbG: Math.round(Number(item.carbG ?? item.carbsG ?? dbMatch?.carbsG ?? 0) * 10) / 10,
      fatG: Math.round(Number(item.fatG ?? dbMatch?.fatG ?? 0) * 10) / 10,
      suitabilityNote: formatAssistantPlainText(item.suitabilityNote || ''),
    };
  };

  const comboItems = Array.isArray(raw.comboItems)
    ? raw.comboItems.map(normalizeDishItem).filter(Boolean)
    : [];

  let topDish = null;

  if (recommendationType === 'NO_SAFE_MATCH') {
    topDish = null;
  } else if (Array.isArray(raw.recommendedDishes) && raw.recommendedDishes.length > 0) {
    topDish = normalizeDishItem(raw.recommendedDishes[0]);
  } else if (raw.foodCode || raw.recommendedDish) {
    const cand = findMatchingCandidate(raw.candidateDishes, raw.foodCode, raw.recommendedDish);
    const dbMatch = findLocalFoodMatch(
      raw.foodCode || cand?.foodCode,
      raw.recommendedDish || cand?.displayName,
      catalog
    );

    const baseDish = {
      foodCode: raw.foodCode || cand?.foodCode || dbMatch?.foodCode || '',
      displayName: formatAssistantPlainText(
        raw.recommendedDish || cand?.displayName || dbMatch?.name || raw.foodCode || ''
      ),
      category: cand?.category || dbMatch?.category || '',
      emoji: cand?.emoji || dbMatch?.emoji || '🍲',
      iconType: cand?.iconType || dbMatch?.iconType || 'salad',
      iconBgColor: cand?.iconBgColor || dbMatch?.iconBgColor || '#E0F2F1',
      iconColor: cand?.iconColor || dbMatch?.iconColor || '#0D9488',
      suggestedWeightG: 0,
      suggestedVolumeCm3: 0,
      estimatedKcal: 0,
      proteinG: 0,
      carbG: 0,
      fatG: 0,
    };

    if (cand && Number(cand.servingWeightG) > 0) {
      const factor = Number(cand.servingWeightG) / 100;
      baseDish.suggestedWeightG = Math.round(Number(cand.servingWeightG));
      baseDish.suggestedVolumeCm3 = Math.round(Number(cand.servingVolumeCm3 || 0));
      baseDish.estimatedKcal = Math.round(Number(cand.kcalPer100g || 0) * factor);
      baseDish.proteinG = Math.round(Number(cand.proteinPer100g || 0) * factor * 10) / 10;
      baseDish.carbG = Math.round(Number(cand.carbPer100g || 0) * factor * 10) / 10;
      baseDish.fatG = Math.round(Number(cand.fatPer100g || 0) * factor * 10) / 10;
    } else if (dbMatch) {
      baseDish.suggestedWeightG = Math.round(dbMatch.weightG);
      baseDish.suggestedVolumeCm3 = Math.round(dbMatch.volumeCm3);
      baseDish.estimatedKcal = Math.round(dbMatch.kcal);
      baseDish.proteinG = dbMatch.proteinG;
      baseDish.carbG = dbMatch.carbsG;
      baseDish.fatG = dbMatch.fatG;
    }

    topDish = baseDish;
  } else if (Array.isArray(raw.candidateDishes) && raw.candidateDishes.length > 0) {
    const firstCand = raw.candidateDishes.find((c) => c && (c.foodCode || c.displayName));
    if (firstCand) {
      const dbMatch = findLocalFoodMatch(firstCand.foodCode, firstCand.displayName, catalog);
      const weightG = Number(firstCand.servingWeightG || dbMatch?.weightG || 200);
      const factor = weightG / 100;
      topDish = {
        foodCode: firstCand.foodCode || dbMatch?.foodCode || '',
        displayName: firstCand.displayName || dbMatch?.name || firstCand.foodCode || '',
        category: firstCand.category || dbMatch?.category || '',
        emoji: firstCand.emoji || dbMatch?.emoji || '🍲',
        iconType: firstCand.iconType || dbMatch?.iconType || 'salad',
        iconBgColor: firstCand.iconBgColor || dbMatch?.iconBgColor || '#E0F2F1',
        iconColor: firstCand.iconColor || dbMatch?.iconColor || '#0D9488',
        suggestedWeightG: Math.round(weightG),
        suggestedVolumeCm3: Math.round(Number(firstCand.servingVolumeCm3 || dbMatch?.volumeCm3 || weightG)),
        estimatedKcal: Math.round(
          firstCand.kcalPer100g != null
            ? Number(firstCand.kcalPer100g) * factor
            : Number(dbMatch?.kcal || 0)
        ),
        proteinG:
          Math.round(
            (firstCand.proteinPer100g != null
              ? Number(firstCand.proteinPer100g) * factor
              : Number(dbMatch?.proteinG || 0)) * 10
          ) / 10,
        carbG:
          Math.round(
            (firstCand.carbPer100g != null
              ? Number(firstCand.carbPer100g) * factor
              : Number(dbMatch?.carbsG || 0)) * 10
          ) / 10,
        fatG:
          Math.round(
            (firstCand.fatPer100g != null
              ? Number(firstCand.fatPer100g) * factor
              : Number(dbMatch?.fatG || 0)) * 10
          ) / 10,
      };
    }
  }

  if (!topDish && !aiReasoningSummary && recommendationType !== 'NO_SAFE_MATCH') {
    return null;
  }

  const targetMealKcal = Math.round(
    Number(
      raw.targetMealKcal ||
        topDish?.estimatedKcal ||
        (remainingKcalToday > 0 ? Math.min(remainingKcalToday, 650) : 500)
    )
  );

  return {
    ...raw,
    targetMealType,
    targetMealKcal,
    fitnessGoal,
    dailyCalorieGoal,
    todayConsumedKcal,
    remainingKcalToday,
    aiReasoningSummary,
    modelSource,
    recommendationType,
    clinicalWarnings,
    comboItems,
    topDish,
    recommendedDishes: topDish ? [topDish] : [],
  };
}

/**
 * Generates a clinically safe local meal recommendation when recommendation-service
 * is unreachable or returns empty on initial load, honoring allergies & health conditions.
 */
export function buildLocalFallbackRecommendation({
  catalog = FOODS_DATABASE,
  dailyGoal = 2000,
  consumedKcal = 0,
  fitnessGoal = 'MAINTAIN',
  healthConditionsCsv = '',
  allergiesCsv = '',
  now = new Date(),
} = {}) {
  const safeGoal = Math.max(1000, Math.round(Number(dailyGoal) || 2000));
  const safeConsumed = Math.max(0, Math.round(Number(consumedKcal) || 0));
  const remainingTodayKcal = Math.max(0, safeGoal - safeConsumed);

  const hour = typeof now?.getHours === 'function' ? now.getHours() : 12;
  let currentMealType = 'DINNER';
  if (hour < 10) currentMealType = 'BREAKFAST';
  else if (hour < 14) currentMealType = 'LUNCH';
  else if (hour < 17) currentMealType = 'SNACK';

  const mealShare = currentMealType === 'SNACK' ? 0.2 : 0.35;
  const targetMealKcal = Math.round(
    remainingTodayKcal > 0
      ? Math.min(Math.max(remainingTodayKcal * mealShare, 220), 650)
      : 300
  );

  const sourceList =
    Array.isArray(catalog) && catalog.length > 0 ? catalog : FOODS_DATABASE;

  const isClinicallySafe = (item) => {
    if (!item || !item.foodCode) return false;
    const check = evaluateClinicalFoodWarnings(
      [item.foodCode],
      healthConditionsCsv,
      allergiesCsv
    );
    return !check.hasCriticalAllergy && check.warnings.length === 0;
  };

  let candidates = sourceList.filter(
    (item) => isClinicallySafe(item) && Number(item.kcal || 0) >= 120
  );
  if (candidates.length === 0) {
    candidates = sourceList.filter(isClinicallySafe);
  }
  if (candidates.length === 0) {
    candidates = FOODS_DATABASE;
  }

  const normGoal = String(fitnessGoal || 'MAINTAIN').trim().toUpperCase();
  const scored = candidates
    .map((item) => {
      const kcal = Number(item.kcal || 250);
      const protein = Number(item.proteinG || 10);
      const kcalDiff = Math.abs(kcal - targetMealKcal);
      let score = -kcalDiff;
      if (normGoal === 'LOSE_WEIGHT' || normGoal === 'LOSE_LIGHT') {
        score += protein * 8 - (kcal > targetMealKcal + 120 ? 150 : 0);
      } else if (normGoal === 'GAIN_WEIGHT' || normGoal === 'GAIN_MUSCLE') {
        score += protein * 5 + kcal * 0.25;
      } else {
        score += protein * 4;
      }
      return { item, score };
    })
    .sort((a, b) => b.score - a.score);

  const chosen = scored[0]?.item || FOODS_DATABASE[0];
  const mealVn = formatMealTypeVn(currentMealType);
  const goalHint =
    normGoal === 'LOSE_WEIGHT' || normGoal === 'LOSE_LIGHT'
      ? 'ưu tiên đạm nạc giúp no lâu và kiểm soát năng lượng cho mục tiêu giảm cân'
      : normGoal === 'GAIN_WEIGHT' || normGoal === 'GAIN_MUSCLE'
        ? 'giàu năng lượng và đạm hỗ trợ mục tiêu tăng cân, phục hồi cơ bắp'
        : 'cân bằng giữa đạm, tinh bột và chất béo giúp duy trì thể trạng ổn định';

  const aiAdvice =
    remainingTodayKcal > 0
      ? `Bạn còn ${remainingTodayKcal.toLocaleString()} kcal hôm nay. ${chosen.name} phù hợp cho ${mealVn.toLowerCase()}, ${goalHint}.`
      : `Bạn đã gần đạt hạn mức calo hôm nay. Gợi ý khẩu phần nhẹ ${chosen.name} cho ${mealVn.toLowerCase()} để cân đối dinh dưỡng.`;

  return {
    currentMealType,
    targetMealType: mealVn,
    targetMealKcal: Math.round(chosen.kcal || targetMealKcal),
    recommendedDish: chosen.name,
    foodCode: chosen.foodCode,
    targetDailyKcal: safeGoal,
    consumedTodayKcal: safeConsumed,
    remainingTodayKcal,
    healthGoal: normGoal,
    aiAdvice,
    aiReasoningSummary: aiAdvice,
    modelSource: 'local-clinical-fallback',
    recommendedDishes: [
      {
        foodCode: chosen.foodCode,
        displayName: chosen.name,
        category: chosen.category || '',
        emoji: chosen.emoji || '🍲',
        iconType: chosen.iconType || 'salad',
        iconBgColor: chosen.iconBgColor || '#E0F2F1',
        iconColor: chosen.iconColor || '#0D9488',
        suggestedWeightG: Math.round(chosen.weightG || 250),
        suggestedVolumeCm3: Math.round(chosen.volumeCm3 || 250),
        estimatedKcal: Math.round(chosen.kcal || 350),
        proteinG: chosen.proteinG || 0,
        carbG: chosen.carbsG || 0,
        fatG: chosen.fatG || 0,
      },
    ],
  };
}
