import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { nutritionService } from '../services/nutritionService';
import { useAuth } from './AuthContext';
import { FOODS_DATABASE } from '../constants/foodsData';
import { NUTRITION_TIPS } from '../constants/tipsData';

const NutritionContext = createContext(null);

export function NutritionProvider({ children }) {
  const { user, isAuthenticated } = useAuth();

  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [selectedMealFilter, setSelectedMealFilter] = useState('ALL'); // 'ALL' | 'BREAKFAST' | 'LUNCH' | 'DINNER'

  const [mealLogs, setMealLogs] = useState([]);
  const [foods, setFoods] = useState(FOODS_DATABASE);
  const [tips, setTips] = useState(NUTRITION_TIPS);
  const [currentTipIndex, setCurrentTipIndex] = useState(0);
  const [recommendation, setRecommendation] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load foods database & tips on mount
  useEffect(() => {
    async function loadStaticData() {
      const [fetchedFoods, fetchedTips] = await Promise.all([
        nutritionService.fetchFoods(),
        nutritionService.fetchTips(user.fitnessGoal || 'ALL'),
      ]);
      if (fetchedFoods && fetchedFoods.length > 0) setFoods(fetchedFoods);
      if (fetchedTips && fetchedTips.length > 0) setTips(fetchedTips);
    }
    loadStaticData();
  }, [user.fitnessGoal]);

  // Load meal logs and recommendation when user or selected date changes
  const refreshMealLogs = useCallback(async () => {
    if (!isAuthenticated || !user.username) {
      setMealLogs([]);
      return;
    }

    setIsLoading(true);
    try {
      const logs = await nutritionService.fetchMealLogs(user.username, selectedDate);
      setMealLogs(logs || []);
    } catch (e) {
      console.warn('[NutriLens] Failed to refresh meal logs:', e);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, user.username, selectedDate]);

  const refreshRecommendation = useCallback(async () => {
    try {
      const rec = await nutritionService.fetchRecommendation(
        isAuthenticated ? user.username : null
      );
      if (rec) setRecommendation(rec);
    } catch (e) {
      console.warn('[NutriLens] Failed to refresh recommendation:', e);
    }
  }, [isAuthenticated, user.username]);

  useEffect(() => {
    refreshMealLogs();
    refreshRecommendation();
  }, [refreshMealLogs, refreshRecommendation]);

  // Daily Totals Calculations for the selected date
  const dailySummary = useMemo(() => {
    const dailyGoal = user.dailyCalorieGoal || 2000;

    let consumedKcal = 0;
    let proteinG = 0;
    let carbsG = 0;
    let fatG = 0;
    let breakfastKcal = 0;
    let lunchKcal = 0;
    let dinnerKcal = 0;

    mealLogs.forEach((log) => {
      const kcal = parseFloat(log.totalKcal) || 0;
      const p = parseFloat(log.totalProteinG) || 0;
      const c = parseFloat(log.totalCarbG) || 0;
      const f = parseFloat(log.totalFatG) || 0;

      consumedKcal += kcal;
      proteinG += p;
      carbsG += c;
      fatG += f;

      const type = (log.mealType || '').toUpperCase();
      if (type === 'BREAKFAST' || type === 'SÁNG') breakfastKcal += kcal;
      else if (type === 'LUNCH' || type === 'TRƯA') lunchKcal += kcal;
      else if (type === 'DINNER' || type === 'TỐI') dinnerKcal += kcal;
    });

    const remainingKcal = Math.max(0, dailyGoal - consumedKcal);
    const progressPercent = Math.min(100, Math.round((consumedKcal / dailyGoal) * 100));

    // Target macros estimation based on standard 40% Carb / 30% Protein / 30% Fat
    const targetProtein = Math.round((dailyGoal * 0.3) / 4);
    const targetCarbs = Math.round((dailyGoal * 0.4) / 4);
    const targetFat = Math.round((dailyGoal * 0.3) / 9);

    return {
      dailyGoal,
      consumedKcal: Math.round(consumedKcal),
      remainingKcal: Math.round(remainingKcal),
      progressPercent,
      proteinG: Math.round(proteinG),
      carbsG: Math.round(carbsG),
      fatG: Math.round(fatG),
      targetProtein,
      targetCarbs,
      targetFat,
      breakfastKcal: Math.round(breakfastKcal),
      lunchKcal: Math.round(lunchKcal),
      dinnerKcal: Math.round(dinnerKcal),
    };
  }, [mealLogs, user.dailyCalorieGoal]);

  // Filtered meal logs based on meal filter tab
  const filteredMealLogs = useMemo(() => {
    if (selectedMealFilter === 'ALL') return mealLogs;
    return mealLogs.filter((log) => {
      const t = (log.mealType || '').toUpperCase();
      if (selectedMealFilter === 'BREAKFAST') return t === 'BREAKFAST' || t === 'SÁNG';
      if (selectedMealFilter === 'LUNCH') return t === 'LUNCH' || t === 'TRƯA';
      if (selectedMealFilter === 'DINNER') return t === 'DINNER' || t === 'TỐI';
      return true;
    });
  }, [mealLogs, selectedMealFilter]);

  const shuffleNextTip = () => {
    if (!tips || tips.length === 0) return;
    setCurrentTipIndex((prev) => (prev + 1) % tips.length);
  };

  const currentTip = tips[currentTipIndex] || tips[0] || null;

  const addMealLog = async (logData) => {
    const payload = {
      userId: user.userId || null,
      username: user.username,
      mealType: logData.mealType,
      loggedAt: logData.loggedAt || new Date().toISOString(),
      totalVolumeCm3: logData.totalVolumeCm3,
      totalWeightG: logData.totalWeightG,
      totalKcal: logData.totalKcal,
      totalProteinG: logData.totalProteinG,
      totalCarbG: logData.totalCarbG,
      totalFatG: logData.totalFatG,
      arSnapshotUrl: logData.arSnapshotUrl || null,
      userNotes: logData.userNotes || '',
      items: logData.items,
    };

    const saved = await nutritionService.createMealLog(payload);
    await refreshMealLogs();
    await refreshRecommendation();
    return saved;
  };

  const removeMealLog = async (id) => {
    await nutritionService.deleteMealLog(id);
    setMealLogs((prev) => prev.filter((item) => item.id !== id));
    await refreshRecommendation();
  };

  return (
    <NutritionContext.Provider
      value={{
        selectedDate,
        setSelectedDate,
        selectedMealFilter,
        setSelectedMealFilter,
        mealLogs: filteredMealLogs,
        allDailyLogs: mealLogs,
        foods,
        tips,
        currentTip,
        shuffleNextTip,
        recommendation,
        dailySummary,
        isLoading,
        refreshMealLogs,
        refreshRecommendation,
        addMealLog,
        removeMealLog,
      }}
    >
      {children}
    </NutritionContext.Provider>
  );
}

export function useNutrition() {
  const context = useContext(NutritionContext);
  if (!context) throw new Error('useNutrition must be used within NutritionProvider');
  return context;
}
