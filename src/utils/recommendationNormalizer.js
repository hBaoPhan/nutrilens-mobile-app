import { FOODS_DATABASE, findFoodByCode } from '../constants/foodsData';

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
  const aiReasoningSummary = String(
    raw.aiReasoningSummary || raw.aiAdvice || ''
  ).trim();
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

  let topDish = null;

  if (Array.isArray(raw.recommendedDishes) && raw.recommendedDishes.length > 0) {
    const first = raw.recommendedDishes[0];
    const dbMatch = findLocalFoodMatch(first.foodCode, first.displayName, catalog);
    topDish = {
      foodCode: first.foodCode || dbMatch?.foodCode || '',
      displayName: first.displayName || dbMatch?.name || first.foodCode || '',
      category: first.category || dbMatch?.category || '',
      emoji: first.emoji || dbMatch?.emoji || '🍲',
      iconType: first.iconType || dbMatch?.iconType || 'salad',
      iconBgColor: first.iconBgColor || dbMatch?.iconBgColor || '#E0F2F1',
      iconColor: first.iconColor || dbMatch?.iconColor || '#0D9488',
      suggestedWeightG: Math.round(Number(first.suggestedWeightG || dbMatch?.weightG || 250)),
      suggestedVolumeCm3: Math.round(Number(first.suggestedVolumeCm3 || dbMatch?.volumeCm3 || 250)),
      estimatedKcal: Math.round(Number(first.estimatedKcal || first.kcal || dbMatch?.kcal || 0)),
      proteinG: Math.round(Number(first.proteinG ?? dbMatch?.proteinG ?? 0) * 10) / 10,
      carbG: Math.round(Number(first.carbG ?? first.carbsG ?? dbMatch?.carbsG ?? 0) * 10) / 10,
      fatG: Math.round(Number(first.fatG ?? dbMatch?.fatG ?? 0) * 10) / 10,
    };
  } else if (raw.foodCode || raw.recommendedDish) {
    const cand = findMatchingCandidate(raw.candidateDishes, raw.foodCode, raw.recommendedDish);
    const dbMatch = findLocalFoodMatch(
      raw.foodCode || cand?.foodCode,
      raw.recommendedDish || cand?.displayName,
      catalog
    );

    const baseDish = {
      foodCode: raw.foodCode || cand?.foodCode || dbMatch?.foodCode || '',
      displayName:
        raw.recommendedDish || cand?.displayName || dbMatch?.name || raw.foodCode || '',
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
  }

  if (!topDish && !aiReasoningSummary) {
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
    topDish,
    recommendedDishes: topDish ? [topDish] : [],
  };
}
