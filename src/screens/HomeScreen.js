import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
    refreshMealLogs,
    refreshRecommendation,
    refreshWaterIntake,
    setSelectedMealFilter,
    isLoading,
  } = useNutrition();

  const streak = useMemo(
    () => (isAuthenticated ? computeActivityStreak(allMealLogs) : { streakDays: 0, isActiveToday: false }),
    [allMealLogs, isAuthenticated]
  );

  const handleRefresh = async () => {
    await Promise.all([
      refreshMealLogs(),
      refreshRecommendation(),
      refreshWaterIntake(),
    ]);
  };

  const handleSelectQuickMeal = (mealType) => {
    setSelectedMealFilter(mealType);
    if (onNavigateTab) onNavigateTab('Diary');
  };

  const displayName = isAuthenticated
    ? user.fullName || user.username
    : 'Khách';

  return (
    <SafeAreaView style={commonStyles.safeArea}>
      <ScrollView
        contentContainerStyle={commonStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />
        }
      >
        {/* 1. Greeting Header Card with Top-Right TikTok Streak Flame */}
        <View style={homeStyles.headerCard}>
          <View style={homeStyles.headerLeft}>
            <Text style={homeStyles.greetingTitle}>Xin chào, {displayName} 👋</Text>
            <Text style={homeStyles.greetingSubtitle}>
              Theo dõi dinh dưỡng thông minh mỗi ngày
            </Text>
          </View>
          <StreakFlameBadge
            testID="home-streak-flame"
            streakDays={streak.streakDays}
            isActiveToday={streak.isActiveToday}
            onPress={() => onNavigateTab && onNavigateTab('Insights')}
          />
        </View>

        {/* 2. Calorie Gauge Card */}
        <CalorieGaugeCard
          consumedKcal={dailySummary.consumedKcal}
          dailyGoal={dailySummary.dailyGoal}
          remainingKcal={dailySummary.remainingKcal}
          progressPercent={dailySummary.progressPercent}
          onPress={() => onNavigateTab && onNavigateTab('Diary')}
        />

        {/* 3. Nutrition Macro Breakdown Row */}
        <View style={homeStyles.gaugeCard}>
          <Text style={[homeStyles.sectionTitle, { alignSelf: 'flex-start' }]}>
            Cân Bằng Dinh Dưỡng Hôm Nay
          </Text>
          <MacroMetricsRow
            proteinG={dailySummary.proteinG}
            carbsG={dailySummary.carbsG}
            fatG={dailySummary.fatG}
            targetProtein={dailySummary.targetProtein}
            targetCarbs={dailySummary.targetCarbs}
            targetFat={dailySummary.targetFat}
          />
        </View>

        {/* 4. Today's Meals Quick Overview */}
        <View style={homeStyles.sectionHeader}>
          <Text style={homeStyles.sectionTitle}>Bữa Ăn Hôm Nay</Text>
          <TouchableOpacity
            onPress={() => onNavigateTab && onNavigateTab('Diary')}
            activeOpacity={0.7}
          >
            <Text style={homeStyles.historyLinkText}>Xem Lịch Sử ➔</Text>
          </TouchableOpacity>
        </View>

        <MealQuickCards
          breakfastKcal={dailySummary.breakfastKcal}
          lunchKcal={dailySummary.lunchKcal}
          dinnerKcal={dailySummary.dinnerKcal}
          onSelectMeal={handleSelectQuickMeal}
        />

        {/* 5. Water Intake Tracker Widget */}
        <WaterIntakeCard
          waterMl={waterMl}
          waterGoalMl={waterGoalMl}
          onAddWater={addWaterIntake}
          onResetWater={resetWaterIntake}
        />

        {/* 6. Meal Recommendation Section (Positioned ABOVE Daily Tip matching Unity 24b9c92) */}
        {recommendation ? (
          <View testID="home-section-recommendation">
            <View style={homeStyles.sectionHeader}>
              <Text style={homeStyles.sectionTitle}>Gợi Ý Bữa Ăn Tiếp Theo</Text>
            </View>
            <RecommendationCard
              recommendation={recommendation}
              onSelectDish={() => onNavigateTab && onNavigateTab('Diary')}
            />
          </View>
        ) : null}

        {/* 7. Daily Health Tip Card */}
        <View testID="home-section-tip">
          <View style={homeStyles.sectionHeader}>
            <Text style={homeStyles.sectionTitle}>Mẹo Dinh Dưỡng Hôm Nay</Text>
          </View>
          <DailyTipCard tip={currentTip} onShuffle={shuffleNextTip} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
