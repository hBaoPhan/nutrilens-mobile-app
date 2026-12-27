import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from 'react';
import { AppState } from 'react-native';
import { nutritionService } from '../services/nutritionService';
import { waterService } from '../services/waterService';
import { useAuth } from './AuthContext';
import {
  calculateDailyMacroTargets,
  calculateDailyWaterGoalMl,
} from '../utils/biometricsCalculator';
import {
  normalizeMealRecommendation,
  buildLocalFallbackRecommendation,
} from '../utils/recommendationNormalizer';
import { FOODS_DATABASE } from '../constants/foodsData';
import { NUTRITION_TIPS } from '../constants/tipsData';

export const DASHBOARD_AUTO_REFRESH_MS = 5 * 60 * 1000;

function isValidRecommendationPayload(rec) {
  return Boolean(normalizeMealRecommendation(rec));
}

const NutritionContext = createContext(null);

export function NutritionProvider({ children }) {
  const { user, isAuthenticated, subscribeAccountSwitch } = useAuth();

  const [selectedDate, setSelectedDate] = useState(() =>
    new Date().toISOString().split('T')[0]
  );
  const [selectedMealFilter, setSelectedMealFilter] = useState('ALL');

  const [allMealLogs, setAllMealLogs] = useState([]);
  const [foods, setFoods] = useState(FOODS_DATABASE);
  const [tips, setTips] = useState(NUTRITION_TIPS);
  const [currentTipIndex, setCurrentTipIndex] = useState(0);
  const [recommendation, setRecommendation] = useState(null);
  const [isRecommendationLoading, setIsRecommendationLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Water Intake State with sequence guard (mirrors Unity waterSyncRequestSeq)
  const [waterMl, setWaterMl] = useState(0);
  const waterSyncSeqRef = useRef(0);
  const recommendationInFlightRef = useRef(false);
  const recommendationInFlightUserRef = useRef(null);
  const recommendationSeqRef = useRef(0);
  const lastDashboardSyncAtRef = useRef(0);
  const todayConsumedKcalRef = useRef(0);

  const waterGoalMl = useMemo(
    () => (isAuthenticated ? calculateDailyWaterGoalMl(user.weightKg, user.activityLevel) : 0),
    [isAuthenticated, user.weightKg, user.activityLevel]
  );

  // Clear water intake, meal logs, and recommendation immediately on logout/account switch
  useEffect(() => {
    if (!subscribeAccountSwitch) return undefined;
    return subscribeAccountSwitch((nextUsername) => {
      waterSyncSeqRef.current += 1;
      recommendationSeqRef.current += 1;
      recommendationInFlightRef.current = false;
      recommendationInFlightUserRef.current = null;
      if (!nextUsername) {
        setAllMealLogs([]);
        setWaterMl(0);
        setRecommendation(null);
        setIsRecommendationLoading(false);
      }
    });
  }, [subscribeAccountSwitch]);

  useEffect(() => {
    let mounted = true;
    async function loadStaticData() {
      const [fetchedFoods, fetchedTips] = await Promise.all([
        nutritionService.fetchFoods(),
        nutritionService.fetchTips(user.fitnessGoal || 'ALL'),
      ]);
      if (!mounted) return;
      if (fetchedFoods && fetchedFoods.length > 0) setFoods(fetchedFoods);
      if (fetchedTips && fetchedTips.length > 0) setTips(fetchedTips);
    }
    loadStaticData();
    return () => {
      mounted = false;
    };
  }, [user.fitnessGoal]);

  const refreshMealLogs = useCallback(async () => {
    if (!isAuthenticated || !user.username) {
      setAllMealLogs([]);
      return;
    }

    setIsLoading(true);
    try {
      const logs = await nutritionService.fetchMealLogs(user.username);
      setAllMealLogs(Array.isArray(logs) ? logs : []);
    } catch (e) {
      console.warn('[NutriLens] Failed to refresh meal logs:', e);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, user.username]);

  const refreshRecommendation = useCallback(
    async ({ forceRefresh = false } = {}) => {
      if (!isAuthenticated || !user.username) {
        setRecommendation(null);
        setIsRecommendationLoading(false);
        return;
      }

      if (
        !forceRefresh &&
        recommendationInFlightRef.current &&
        recommendationInFlightUserRef.current === user.username
      ) {
        return;
      }

      const reqSeq = ++recommendationSeqRef.current;
      recommendationInFlightRef.current = true;
      recommendationInFlightUserRef.current = user.username;
      setIsRecommendationLoading(true);
      // Seed an instant clinically-safe suggestion so Home never shows a blank gap while AI/RAG responds
      setRecommendation(
        (prev) =>
          prev ||
          buildLocalFallbackRecommendation({
            dailyGoal: user.dailyCalorieGoal || 2000,
            consumedKcal: todayConsumedKcalRef.current,
            fitnessGoal: user.fitnessGoal,
            healthConditionsCsv: user.healthConditions,
            allergiesCsv: user.allergies,
          })
      );
      try {
        const rec = await nutritionService.fetchRecommendation(user.username);
        if (reqSeq !== recommendationSeqRef.current) return;
        if (isValidRecommendationPayload(rec)) {
          setRecommendation(rec);
        } else {
          setRecommendation(
            (prev) =>
              prev ||
              buildLocalFallbackRecommendation({
                dailyGoal: user.dailyCalorieGoal || 2000,
                consumedKcal: todayConsumedKcalRef.current,
                fitnessGoal: user.fitnessGoal,
                healthConditionsCsv: user.healthConditions,
                allergiesCsv: user.allergies,
              })
          );
        }
      } catch (e) {
        if (reqSeq !== recommendationSeqRef.current) return;
        console.warn('[NutriLens] Failed to refresh recommendation:', e);
        setRecommendation(
          (prev) =>
            prev ||
            buildLocalFallbackRecommendation({
              dailyGoal: user.dailyCalorieGoal || 2000,
              consumedKcal: todayConsumedKcalRef.current,
              fitnessGoal: user.fitnessGoal,
              healthConditionsCsv: user.healthConditions,
              allergiesCsv: user.allergies,
            })
        );
      } finally {
        if (reqSeq === recommendationSeqRef.current) {
          recommendationInFlightRef.current = false;
          recommendationInFlightUserRef.current = null;
          setIsRecommendationLoading(false);
        }
      }
    },
    [
      isAuthenticated,
      user.username,
      user.dailyCalorieGoal,
      user.fitnessGoal,
      user.healthConditions,
      user.allergies,
    ]
  );

  const refreshWaterIntake = useCallback(async () => {
    const userKey = isAuthenticated ? user.username : 'guest';
    const cached = await waterService.getCachedWaterMl(userKey);
    setWaterMl(cached);

    if (!isAuthenticated) return;
    const reqSeq = waterSyncSeqRef.current;
    try {
      const res = await waterService.fetchTodayWater(waterGoalMl);
      if (res && reqSeq === waterSyncSeqRef.current) {
        await waterService.setCachedWaterMl(userKey, res.amountMl);
        setWaterMl(res.amountMl);
      }
    } catch (e) {
      console.warn('[NutriLens Water] Sync today failed, keeping cached ml:', e?.message);
    }
  }, [isAuthenticated, user.username, waterGoalMl]);

  const refreshDashboardAll = useCallback(
    async ({ forceRefresh = false } = {}) => {
      lastDashboardSyncAtRef.current = Date.now();
      await Promise.all([
        refreshMealLogs(),
        refreshRecommendation({ forceRefresh }),
        refreshWaterIntake(),
      ]);
    },
    [refreshMealLogs, refreshRecommendation, refreshWaterIntake]
  );

  useEffect(() => {
    refreshDashboardAll({ forceRefresh: false });
  }, [refreshDashboardAll]);

  // Periodic 5-minute dashboard auto-refresh & foreground AppState resume sync (mirrors Unity 3edf340 & 9d5f3b2)
  useEffect(() => {
    if (!isAuthenticated) return undefined;

    const timer = setInterval(() => {
      refreshDashboardAll({ forceRefresh: false });
    }, DASHBOARD_AUTO_REFRESH_MS);

    const subscription = AppState?.addEventListener
      ? AppState.addEventListener('change', (nextState) => {
          if (
            nextState === 'active' &&
            Date.now() - lastDashboardSyncAtRef.current >= DASHBOARD_AUTO_REFRESH_MS
          ) {
            refreshDashboardAll({ forceRefresh: false });
          }
        })
      : null;

    return () => {
      clearInterval(timer);
      if (subscription && typeof subscription.remove === 'function') {
        subscription.remove();
      }
    };
  }, [isAuthenticated, refreshDashboardAll]);

  const addWaterIntake = useCallback(
    async (deltaMl) => {
      const userKey = isAuthenticated ? user.username : 'guest';
      const reqSeq = ++waterSyncSeqRef.current;

      setWaterMl((prev) => {
        const next = Math.max(0, Math.min(10000, prev + deltaMl));
        waterService.setCachedWaterMl(userKey, next);
        return next;
      });

      if (!isAuthenticated) return;

      try {
        const res = await waterService.addWater(deltaMl, waterGoalMl);
        if (res && reqSeq === waterSyncSeqRef.current) {
          await waterService.setCachedWaterMl(userKey, res.amountMl);
          setWaterMl(res.amountMl);
        }
      } catch (e) {
        console.warn('[NutriLens Water] Sync add failed:', e?.message);
      }
    },
    [isAuthenticated, user.username, waterGoalMl]
  );

  const resetWaterIntake = useCallback(async () => {
    const userKey = isAuthenticated ? user.username : 'guest';
    const reqSeq = ++waterSyncSeqRef.current;

    setWaterMl(0);
    await waterService.setCachedWaterMl(userKey, 0);

    if (!isAuthenticated) return;
    try {
      await waterService.resetTodayWater(waterGoalMl);
      if (reqSeq === waterSyncSeqRef.current) {
        setWaterMl(0);
      }
    } catch (e) {
      console.warn('[NutriLens Water] Sync reset failed:', e?.message);
    }
  }, [isAuthenticated, user.username, waterGoalMl]);

  // Meal logs filtered by selectedDate (YYYY-MM-DD)
  const logsForSelectedDate = useMemo(() => {
    return allMealLogs.filter((log) => {
      if (!log.loggedAt) return false;
      return String(log.loggedAt).slice(0, 10) === selectedDate;
    });
  }, [allMealLogs, selectedDate]);

  // Map of YYYY-MM-DD -> total kcal across all fetched logs (used by Calendar DayGoalStatus!)
  const dailyKcalMap = useMemo(() => {
    const map = {};
    allMealLogs.forEach((log) => {
      const dateKey = log.loggedAt ? String(log.loggedAt).slice(0, 10) : null;
      if (!dateKey) return;
      map[dateKey] = (map[dateKey] || 0) + (parseFloat(log.totalKcal) || 0);
    });
    return map;
  }, [allMealLogs]);

  // Daily Summary for Today (Dashboard) — clears targets to 0 in guest mode matching Unity 4cd401d
  const dailySummary = useMemo(() => {
    if (!isAuthenticated) {
      return {
        dailyGoal: 0,
        consumedKcal: 0,
        remainingKcal: 0,
        progressPercent: 0,
        proteinG: 0,
        carbsG: 0,
        fatG: 0,
        targetProtein: 0,
        targetCarbs: 0,
        targetFat: 0,
        breakfastKcal: 0,
        lunchKcal: 0,
        dinnerKcal: 0,
      };
    }

    const dailyGoal = user.dailyCalorieGoal || 2000;
    const todayIso = new Date().toISOString().split('T')[0];
    const todayLogs = allMealLogs.filter(
      (log) => log.loggedAt && String(log.loggedAt).slice(0, 10) === todayIso
    );

    let consumedKcal = 0;
    let proteinG = 0;
    let carbsG = 0;
    let fatG = 0;
    let breakfastKcal = 0;
    let lunchKcal = 0;
    let dinnerKcal = 0;

    todayLogs.forEach((log) => {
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

    const clinicalMacros = calculateDailyMacroTargets({
      dailyGoalKcal: dailyGoal,
      weightKg: user.weightKg,
      activityLevel: user.activityLevel,
      fitnessGoal: user.fitnessGoal,
      healthConditionsCsv: user.healthConditions,
    });

    return {
      dailyGoal,
      consumedKcal: Math.round(consumedKcal),
      remainingKcal: Math.round(remainingKcal),
      progressPercent,
      proteinG: Math.round(proteinG),
      carbsG: Math.round(carbsG),
      fatG: Math.round(fatG),
      targetProtein: clinicalMacros.proteinG,
      targetCarbs: clinicalMacros.carbsG,
      targetFat: clinicalMacros.fatG,
      breakfastKcal: Math.round(breakfastKcal),
      lunchKcal: Math.round(lunchKcal),
      dinnerKcal: Math.round(dinnerKcal),
    };
  }, [allMealLogs, isAuthenticated, user]);

  useEffect(() => {
    todayConsumedKcalRef.current = dailySummary.consumedKcal || 0;
  }, [dailySummary.consumedKcal]);

  const filteredMealLogs = useMemo(() => {
    if (selectedMealFilter === 'ALL') return logsForSelectedDate;
    return logsForSelectedDate.filter((log) => {
      const t = (log.mealType || '').toUpperCase();
      if (selectedMealFilter === 'BREAKFAST') return t === 'BREAKFAST' || t === 'SÁNG';
      if (selectedMealFilter === 'LUNCH') return t === 'LUNCH' || t === 'TRƯA';
      if (selectedMealFilter === 'DINNER') return t === 'DINNER' || t === 'TỐI';
      return true;
    });
  }, [logsForSelectedDate, selectedMealFilter]);

  const shuffleNextTip = useCallback(() => {
    if (!tips || tips.length === 0) return;
    setCurrentTipIndex((prev) => (prev + 1) % tips.length);
  }, [tips]);

  const currentTip = tips[currentTipIndex] || tips[0] || null;

  const addMealLog = useCallback(
    async (logData) => {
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
      await refreshRecommendation({ forceRefresh: true });
      return saved;
    },
    [user.userId, user.username, refreshMealLogs, refreshRecommendation]
  );

  const editMealLog = useCallback(
    async (id, updates) => {
      const updated = await nutritionService.updateMealLog(id, updates);
      await refreshMealLogs();
      await refreshRecommendation({ forceRefresh: true });
      return updated;
    },
    [refreshMealLogs, refreshRecommendation]
  );

  const removeMealLog = useCallback(
    async (id) => {
      await nutritionService.deleteMealLog(id);
      setAllMealLogs((prev) => prev.filter((item) => item.id !== id));
      await refreshRecommendation({ forceRefresh: true });
    },
    [refreshRecommendation]
  );

  return (
    <NutritionContext.Provider
      value={{
        selectedDate,
        setSelectedDate,
        selectedMealFilter,
        setSelectedMealFilter,
        mealLogs: filteredMealLogs,
        allMealLogs,
        dailyKcalMap,
        foods,
        tips,
        currentTip,
        shuffleNextTip,
        recommendation,
        isRecommendationLoading,
        dailySummary,
        waterMl,
        waterGoalMl,
        addWaterIntake,
        resetWaterIntake,
        refreshWaterIntake,
        isLoading,
        refreshMealLogs,
        refreshRecommendation,
        refreshDashboardAll,
        addMealLog,
        editMealLog,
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
