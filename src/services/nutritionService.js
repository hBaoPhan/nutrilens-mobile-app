import { API_ENDPOINTS } from '../config/api';
import { httpClient } from './httpClient';
import {
  FOODS_DATABASE,
  findFoodByCode,
  getFoodsByCategory,
} from '../constants/foodsData';
import { NUTRITION_TIPS } from '../constants/tipsData';

export const nutritionService = {
  async fetchFoods(category = null) {
    try {
      const data = await httpClient.get(API_ENDPOINTS.FOODS, {
        query: category ? { category } : null,
        auth: false,
      });
      if (Array.isArray(data) && data.length > 0) {
        return data;
      }
    } catch (e) {
      console.warn('[NutriLens] Backend foods fetch failed, using local database:', e.message);
    }

    return getFoodsByCategory(category, FOODS_DATABASE);
  },

  async fetchMealLogs(username, date = null, mealType = null) {
    if (!username) return [];
    try {
      const data = await httpClient.get(API_ENDPOINTS.MEAL_LOGS, {
        query: {
          username,
          date: date || undefined,
          mealType: mealType && mealType !== 'ALL' ? mealType : undefined,
        },
        auth: true,
      });
      return Array.isArray(data) ? data : [];
    } catch (e) {
      console.warn('[NutriLens] Failed to fetch meal logs:', e.message);
      return [];
    }
  },

  async createMealLog(payload) {
    return httpClient.post(API_ENDPOINTS.MEAL_LOGS, payload, { auth: true });
  },

  async updateMealLog(id, { mealType, portionScale } = {}) {
    const body = {};
    if (mealType) body.mealType = mealType;
    if (typeof portionScale === 'number' && Math.abs(portionScale - 1.0) > 0.01) {
      body.portionScale = Number(portionScale.toFixed(2));
    }
    return httpClient.put(`${API_ENDPOINTS.MEAL_LOGS}/${id}`, body, { auth: true });
  },

  async deleteMealLog(id) {
    await httpClient.delete(`${API_ENDPOINTS.MEAL_LOGS}/${id}`, { auth: true });
    return true;
  },

  async fetchTips(targetGoal = 'ALL') {
    try {
      const data = await httpClient.get(API_ENDPOINTS.TIPS, {
        query: targetGoal && targetGoal !== 'ALL' ? { targetGoal } : null,
        auth: false,
      });
      if (Array.isArray(data) && data.length > 0) return data;
    } catch (e) {
      console.warn('[NutriLens] Backend tips fetch failed, using local tips:', e.message);
    }
    return NUTRITION_TIPS;
  },

  async fetchRecommendation(username = null) {
    try {
      return await httpClient.get(API_ENDPOINTS.RECOMMENDATIONS_NEXT_MEAL, {
        query: username ? { username } : null,
        auth: true,
        timeoutMs: 25000,
      });
    } catch (e) {
      console.warn('[NutriLens] Backend recommendations fetch failed:', e.message);
      return null;
    }
  },

  async multiVolumetricAnalyze(components, userWeightKg = 65, clinicalContext = null) {
    const payload = {
      userWeightKg: parseFloat(userWeightKg) || 65.0,
      components: components.map((c) => {
        const entry = {
          foodCode: c.foodCode,
          volumeCm3: parseFloat(c.volumeCm3) || 150.0,
          portionRatio: parseFloat(c.portionRatio) || 1.0,
        };
        if (c.inlineNutrition && typeof c.inlineNutrition === 'object') {
          entry.inlineNutrition = {
            displayName: c.displayName || c.inlineNutrition.displayName || c.foodCode,
            foodType: c.foodType || c.inlineNutrition.foodType || 'COMPOSITE_DISH',
            densityGramsPerCm3: parseFloat(c.inlineNutrition.densityGramsPerCm3) || 1.0,
            kcalPer100g: parseFloat(c.inlineNutrition.kcalPer100g) || 0,
            proteinPer100g: parseFloat(c.inlineNutrition.proteinPer100g) || 0,
            carbPer100g: parseFloat(c.inlineNutrition.carbPer100g) || 0,
            fatPer100g: parseFloat(c.inlineNutrition.fatPer100g) || 0,
            recognitionSource: c.recognitionSource || 'GEMINI_EXTERNAL',
          };
        }
        if (Array.isArray(c.allergenTags) && c.allergenTags.length > 0) {
          entry.allergenTags = c.allergenTags;
        }
        if (Array.isArray(c.conditionRisks) && c.conditionRisks.length > 0) {
          entry.conditionRisks = c.conditionRisks;
        }
        if (c.allergenPresence && typeof c.allergenPresence === 'object') {
          entry.allergenPresence = c.allergenPresence;
        }
        if (typeof c.visualAllergenNotes === 'string' && c.visualAllergenNotes.trim()) {
          entry.visualAllergenNotes = c.visualAllergenNotes.trim();
        }
        return entry;
      }),
    };

    if (clinicalContext && typeof clinicalContext === 'object') {
      if (clinicalContext.userAllergies) {
        payload.userAllergies = clinicalContext.userAllergies;
      }
      if (clinicalContext.userHealthConditions) {
        payload.userHealthConditions = clinicalContext.userHealthConditions;
      }
      if (typeof clinicalContext.todayConsumedCarbG === 'number' && clinicalContext.todayConsumedCarbG >= 0) {
        payload.todayConsumedCarbG = Number(clinicalContext.todayConsumedCarbG.toFixed(1));
      }
      if (typeof clinicalContext.todayConsumedFatG === 'number' && clinicalContext.todayConsumedFatG >= 0) {
        payload.todayConsumedFatG = Number(clinicalContext.todayConsumedFatG.toFixed(1));
      }
      if (typeof clinicalContext.todayConsumedKcal === 'number' && clinicalContext.todayConsumedKcal >= 0) {
        payload.todayConsumedKcal = Number(clinicalContext.todayConsumedKcal.toFixed(1));
      }
      if (typeof clinicalContext.dailyCalorieGoal === 'number' && clinicalContext.dailyCalorieGoal > 0) {
        payload.dailyCalorieGoal = Math.round(clinicalContext.dailyCalorieGoal);
      }
    }

    try {
      const res = await httpClient.post(
        API_ENDPOINTS.MULTI_VOLUMETRIC_ANALYZE,
        payload,
        { auth: true }
      );
      if (res && Array.isArray(res.components)) {
        return res;
      }
    } catch (e) {
      console.warn('[NutriLens] Multi-volumetric API failed, calculating locally:', e.message);
    }

    let totalEffectiveVolume = 0;
    let totalEstimatedWeight = 0;
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;

    const calculatedComponents = components.map((comp) => {
      const inline = comp.inlineNutrition;
      const matched = findFoodByCode(comp.foodCode) || (inline
        ? {
            foodCode: comp.foodCode,
            name: comp.displayName || inline.displayName || comp.foodCode,
            foodType: comp.foodType || inline.foodType || 'COMPOSITE_DISH',
            emoji: '✨',
            density: parseFloat(inline.densityGramsPerCm3) || 1.0,
            kcal: parseFloat(inline.kcalPer100g) || 150,
            weightG: 100,
            proteinG: parseFloat(inline.proteinPer100g) || 8,
            carbsG: parseFloat(inline.carbPer100g) || 18,
            fatG: parseFloat(inline.fatPer100g) || 5,
            externalDish: true,
          }
        : {
            name: comp.displayName || comp.foodCode,
            foodType: 'COMPOSITE_DISH',
            emoji: '🍽️',
            density: 1.0,
            kcal: 180,
            weightG: 120,
            proteinG: 10,
            carbsG: 18,
            fatG: 6,
          });

      const ratio = comp.portionRatio || 1.0;
      const volume = comp.volumeCm3 || matched.volumeCm3 || 150;
      const effectiveVol = volume * ratio;
      const weight = effectiveVol * (matched.density || 1.0);
      const factor = weight / (matched.weightG || 100);

      const cal = (matched.kcal || 150) * factor;
      const p = (matched.proteinG || 10) * factor;
      const c = (matched.carbsG || 15) * factor;
      const f = (matched.fatG || 5) * factor;

      totalEffectiveVolume += effectiveVol;
      totalEstimatedWeight += weight;
      totalCalories += cal;
      totalProtein += p;
      totalCarbs += c;
      totalFat += f;

      return {
        foodCode: matched.foodCode || comp.foodCode,
        displayName: matched.name,
        foodType: matched.foodType,
        emoji: matched.emoji,
        effectiveVolumeCm3: Math.round(effectiveVol * 10) / 10,
        estimatedWeightGrams: Math.round(weight * 10) / 10,
        caloriesKcal: Math.round(cal * 10) / 10,
        proteinGrams: Math.round(p * 10) / 10,
        carbGrams: Math.round(c * 10) / 10,
        fatGrams: Math.round(f * 10) / 10,
        recognitionSource: comp.recognitionSource || (matched.externalDish ? 'GEMINI_EXTERNAL' : 'YOLO_CATALOG'),
        externalDish: Boolean(matched.externalDish || comp.isExternalDish),
      };
    });

    const safeWeight = parseFloat(userWeightKg) || 65;
    const runKcalPerMin = (8.3 * 3.5 * safeWeight) / 200;
    const walkKcalPerMin = (3.8 * 3.5 * safeWeight) / 200;

    return {
      summaryTitle: `Phân Tích Dinh Dưỡng (${components.length} thành phần)`,
      totalComponentsCount: components.length,
      totalEffectiveVolumeCm3: Math.round(totalEffectiveVolume * 10) / 10,
      totalEstimatedWeightGrams: Math.round(totalEstimatedWeight * 10) / 10,
      totalCaloriesKcal: Math.round(totalCalories * 10) / 10,
      totalProteinGrams: Math.round(totalProtein * 10) / 10,
      totalCarbGrams: Math.round(totalCarbs * 10) / 10,
      totalFatGrams: Math.round(totalFat * 10) / 10,
      runningMinutesNeeded: Math.ceil(totalCalories / Math.max(1, runKcalPerMin)),
      briskWalkingMinutesNeeded: Math.ceil(totalCalories / Math.max(1, walkKcalPerMin)),
      components: calculatedComponents,
      isLocalFallback: true,
    };
  },
};
