import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useNutrition } from '../context/NutritionContext';
import { computeActivityStreak } from '../utils/streakCalculator';
import { StreakFlameBadge } from '../components/common/StreakFlameBadge';
import { CalorieGaugeCard } from '../components/dashboard/CalorieGaugeCard';
import { MacroMetricsRow } from '../components/dashboard/MacroMetricsRow';
import { MealQuickCards } from '../components/dashboard/MealQuickCards';
import { WaterIntakeCard } from '../components/dashboard/WaterIntakeCard';
import { DailyTipCard } from '../components/dashboard/DailyTipCard';
import { RecommendationCard } from '../components/dashboard/RecommendationCard';
import { commonStyles } from '../styles/common.styles';
import { homeStyles } from '../styles/home.styles';

export function HomeScreen({ onNavigateTab }) {
  const { colors } = useTheme();
  const { user, isAuthenticated } = useAuth();
  const {
    allMealLogs,
    dailySummary,
    waterMl,
    waterGoalMl,
    addWaterIntake,
    resetWaterIntake,
    currentTip,
    shuffleNextTip,
    recommendation,
    isRecommendationLoading,
    refreshRecommendation,
    refreshDashboardAll,
    setSelectedMealFilter,
    isLoading,
  } = useNutrition();

  const streak = useMemo(
    () =>
      isAuthenticated
        ? computeActivityStreak(allMealLogs)
        : { streakDays: 0, isActiveToday: false },
    [allMealLogs, isAuthenticated]
  );

  const handleRefresh = async () => {
    await refreshDashboardAll({ forceRefresh: true });
  };

  const handleSelectQuickMeal = (mealType) => {
    setSelectedMealFilter(mealType);
    if (onNavigateTab) onNavigateTab('Diary');
  };

  const displayName = isAuthenticated
    ? user.fullName || user.username
    : 'Khách';

  return (
    <SafeAreaView
      style={[commonStyles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={commonStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />
        }
      >
        {/* 1. Greeting Header with Matte Graphite Streak Pill */}
        <View style={homeStyles.headerCard}>
          <View style={homeStyles.headerLeft}>
            <Text style={[homeStyles.greetingTitle, { color: colors.text }]}>
              Xin chào, {displayName}
            </Text>
            <Text style={[homeStyles.greetingSubtitle, { color: colors.textMuted }]}>
              Theo dõi dinh dưỡng định lượng mỗi ngày
            </Text>
          </View>
          <StreakFlameBadge
            testID="home-streak-flame"
            streakDays={streak.streakDays}
            isActiveToday={streak.isActiveToday}
            onPress={() => onNavigateTab && onNavigateTab('Insights')}
          />
        </View>

        {/* 2. Unified Hero Volumetric Calibration Arc + Macro Breakdown */}
        <CalorieGaugeCard
          consumedKcal={dailySummary.consumedKcal}
          dailyGoal={dailySummary.dailyGoal}
          remainingKcal={dailySummary.remainingKcal}
          progressPercent={dailySummary.progressPercent}
          onPress={() => onNavigateTab && onNavigateTab('Diary')}
        >
          <MacroMetricsRow
            proteinG={dailySummary.proteinG}
            carbsG={dailySummary.carbsG}
            fatG={dailySummary.fatG}
            targetProtein={dailySummary.targetProtein}
            targetCarbs={dailySummary.targetCarbs}
            targetFat={dailySummary.targetFat}
          />
        </CalorieGaugeCard>

        {/* 3. Today's Meals Quick Overview */}
        <View style={homeStyles.sectionHeader}>
          <Text style={[homeStyles.sectionTitle, { color: colors.text }]}>
            Bữa Ăn Hôm Nay
          </Text>
          <TouchableOpacity
            onPress={() => onNavigateTab && onNavigateTab('Diary')}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={[homeStyles.historyLinkText, { color: colors.primary }]}>
              Xem Lịch Sử →
            </Text>
          </TouchableOpacity>
        </View>

        <MealQuickCards
          breakfastKcal={dailySummary.breakfastKcal}
          lunchKcal={dailySummary.lunchKcal}
          dinnerKcal={dailySummary.dinnerKcal}
          onSelectMeal={handleSelectQuickMeal}
        />

        {/* 4. Calibrated 9-Segment Water Intake Tracker */}
        <WaterIntakeCard
          waterMl={waterMl}
          waterGoalMl={waterGoalMl}
          onAddWater={addWaterIntake}
          onResetWater={resetWaterIntake}
        />

        {/* 5. AI Meal Recommendation (Positioned ABOVE Daily Tip matching Unity 24b9c92) */}
        {recommendation || (isAuthenticated && isRecommendationLoading) ? (
          <View testID="home-section-recommendation">
            <View style={homeStyles.sectionHeader}>
              <Text style={[homeStyles.sectionTitle, { color: colors.text }]}>
                Gợi Ý Bữa Ăn Tiếp Theo
              </Text>
              <TouchableOpacity
                testID="btn-refresh-recommendation"
                onPress={() => refreshRecommendation({ forceRefresh: true })}
                activeOpacity={0.7}
                disabled={isRecommendationLoading}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={[homeStyles.historyLinkText, { color: colors.primary }]}>
                  {isRecommendationLoading ? 'Đang tải...' : 'Làm mới ↻'}
                </Text>
              </TouchableOpacity>
            </View>
            {recommendation ? (
              <RecommendationCard
                recommendation={recommendation}
                onSelectDish={() => onNavigateTab && onNavigateTab('Diary')}
              />
            ) : (
              <View
                testID="recommendation-loading-card"
                style={homeStyles.recommendLoadingCard}
              >
                <ActivityIndicator size="small" color="#86EFAC" />
                <Text style={homeStyles.recommendLoadingText}>
                  Đang phân tích thực đơn phù hợp cho bữa tiếp theo...
                </Text>
              </View>
            )}
          </View>
        ) : null}

        {/* 6. Daily Health Tip Card */}
        <View testID="home-section-tip">
          <View style={homeStyles.sectionHeader}>
            <Text style={[homeStyles.sectionTitle, { color: colors.text }]}>
              Mẹo Dinh Dưỡng Hôm Nay
            </Text>
          </View>
          <DailyTipCard tip={currentTip} onShuffle={shuffleNextTip} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
