import { ApiConfig } from '../config/api';
import { authService } from './authService';
import { FOODS_DATABASE } from '../constants/foodsData';
import { NUTRITION_TIPS } from '../constants/tipsData';

export const nutritionService = {
  async getAuthHeaders() {
    const token = await authService.getStoredToken();
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
  },

  async fetchFoods(category = null) {
    try {
      let url = `${ApiConfig.getBaseUrl()}/api/v1/nutrition/foods`;
      if (category) url += `?category=${encodeURIComponent(category)}`;

      const res = await fetch(url, { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          return data;
        }
      }
    } catch (e) {
      console.warn('[NutriLens] Backend foods fetch failed, using local database:', e.message);
    }

    if (category) {
      return FOODS_DATABASE.filter(
        (f) => f.category.toLowerCase() === category.toLowerCase()
      );
    }
    return FOODS_DATABASE;
  },

  async fetchMealLogs(username, date = null, mealType = null) {
    if (!username) return [];

    try {
      let url = `${ApiConfig.getBaseUrl()}/api/v1/nutrition/meal-logs?username=${encodeURIComponent(username)}`;
      if (date) url += `&date=${encodeURIComponent(date)}`;
      if (mealType) url += `&mealType=${encodeURIComponent(mealType)}`;

      const headers = await this.getAuthHeaders();
      const res = await fetch(url, { method: 'GET', headers });
      if (res.ok) {
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      }
    } catch (e) {
      console.warn('[NutriLens] Failed to fetch meal logs from server:', e.message);
    }
    return [];
  },

  async createMealLog(payload) {
    const url = `${ApiConfig.getBaseUrl()}/api/v1/nutrition/meal-logs`;
    const headers = await this.getAuthHeaders();

    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Không thể lưu nhật ký: ${err || res.statusText}`);
    }

    return await res.json();
  },

  async deleteMealLog(id) {
    const url = `${ApiConfig.getBaseUrl()}/api/v1/nutrition/meal-logs/${id}`;
    const headers = await this.getAuthHeaders();

    const res = await fetch(url, {
      method: 'DELETE',
      headers,
    });

    if (!res.ok) {
      throw new Error('Xóa nhật ký bữa ăn thất bại');
    }
    return true;
  },

  async fetchTips(targetGoal = 'ALL') {
    try {
      let url = `${ApiConfig.getBaseUrl()}/api/v1/tips`;
      if (targetGoal && targetGoal !== 'ALL') {
        url += `?targetGoal=${encodeURIComponent(targetGoal)}`;
      }

      const res = await fetch(url, { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) return data;
      }
    } catch (e) {
      console.warn('[NutriLens] Backend tips fetch failed, using local tips:', e.message);
    }
    return NUTRITION_TIPS;
  },

  async fetchRecommendation(username = null) {
    try {
      let url = `${ApiConfig.getBaseUrl()}/api/v1/nutrition/recommendations/next-meal`;
      if (username) url += `?username=${encodeURIComponent(username)}`;

      const res = await fetch(url, { method: 'GET' });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('[NutriLens] Backend recommendations fetch failed:', e.message);
    }
    return null;
  },

  async multiVolumetricAnalyze(components, userWeightKg = 65) {
    const url = `${ApiConfig.getBaseUrl()}/api/v1/nutrition/multi-volumetric-analyze`;
    const headers = await this.getAuthHeaders();

    const payload = {
      userWeightKg: parseFloat(userWeightKg) || 65.0,
      components: components.map((c) => ({
        foodCode: c.foodCode,
        volumeCm3: parseFloat(c.volumeCm3) || 100.0,
        portionRatio: parseFloat(c.portionRatio) || 1.0,
      })),
    };

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('[NutriLens] Multi-volumetric API failed, calculating locally:', e.message);
    }

    // Local volumetric calculation fallback matching Backend Core algorithms
    let totalEffectiveVolume = 0;
    let totalEstimatedWeight = 0;
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;

    const calculatedComponents = components.map((comp) => {
      const matched = FOODS_DATABASE.find((f) => f.foodCode === comp.foodCode) || {
        name: comp.foodCode,
        foodType: 'COMPOSITE_DISH',
        emoji: '🍽️',
        density: 1.0,
        kcal: 150,
        weightG: 100,
        proteinG: 10,
        carbsG: 15,
        fatG: 5,
      };

      const ratio = comp.portionRatio || 1.0;
      const volume = comp.volumeCm3 || 150;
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
        foodCode: comp.foodCode,
        displayName: matched.name,
        foodType: matched.foodType,
        emoji: matched.emoji,
        effectiveVolumeCm3: Math.round(effectiveVol * 10) / 10,
        estimatedWeightGrams: Math.round(weight * 10) / 10,
        caloriesKcal: Math.round(cal * 10) / 10,
        proteinGrams: Math.round(p * 10) / 10,
        carbGrams: Math.round(c * 10) / 10,
        fatGrams: Math.round(f * 10) / 10,
      };
    });

    const runningMinutes = Math.ceil(totalCalories / 10);
    const briskWalkingMinutes = Math.ceil(totalCalories / 4.5);

    return {
      summaryTitle: `Phân Tích Dinh Dưỡng (${components.length} thành phần)`,
      totalComponentsCount: components.length,
      totalEffectiveVolumeCm3: Math.round(totalEffectiveVolume * 10) / 10,
      totalEstimatedWeightGrams: Math.round(totalEstimatedWeight * 10) / 10,
      totalCaloriesKcal: Math.round(totalCalories * 10) / 10,
      totalProteinGrams: Math.round(totalProtein * 10) / 10,
      totalCarbGrams: Math.round(totalCarbs * 10) / 10,
      totalFatGrams: Math.round(totalFat * 10) / 10,
      runningMinutesNeeded: runningMinutes,
      briskWalkingMinutesNeeded: briskWalkingMinutes,
      components: calculatedComponents,
    };
  },
};
