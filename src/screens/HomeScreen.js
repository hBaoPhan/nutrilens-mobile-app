import React from 'react';
import {
  View,
  Text,
  ScrollView,
  SafeAreaView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useNutrition } from '../context/NutritionContext';
import { CalorieGaugeCard } from '../components/dashboard/CalorieGaugeCard';
import { MacroMetricsRow } from '../components/dashboard/MacroMetricsRow';
import { MealQuickCards } from '../components/dashboard/MealQuickCards';
import { DailyTipCard } from '../components/dashboard/DailyTipCard';
import { RecommendationCard } from '../components/dashboard/RecommendationCard';
import { commonStyles } from '../styles/common.styles';
import { homeStyles } from '../styles/home.styles';

export function HomeScreen({ navigation, onNavigateTab }) {
  const { user, isAuthenticated } = useAuth();
  const {
    dailySummary,
    currentTip,
    shuffleNextTip,
    recommendation,
    refreshMealLogs,
    refreshRecommendation,
    setSelectedMealFilter,
    isLoading,
  } = useNutrition();

  const handleRefresh = async () => {
    await Promise.all([refreshMealLogs(), refreshRecommendation()]);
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
        {/* 1. Greeting Header Card */}
        <View style={homeStyles.headerCard}>
          <View style={homeStyles.headerLeft}>
            <Text style={homeStyles.greetingTitle}>Xin chào, {displayName} 👋</Text>
            <Text style={homeStyles.greetingSubtitle}>
              Mục tiêu dinh dưỡng thông minh hàng ngày
            </Text>
          </View>
          <TouchableOpacity
            style={homeStyles.avatarPill}
            onPress={() => onNavigateTab && onNavigateTab('Profile')}
            activeOpacity={0.8}
          >
            <Text style={homeStyles.avatarEmoji}>
              {user.gender === 'FEMALE' ? '👩‍🦰' : '🧑‍💻'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 2. Calorie Gauge Card (Hero Section) */}
        <CalorieGaugeCard
          consumedKcal={dailySummary.consumedKcal}
          dailyGoal={dailySummary.dailyGoal}
          remainingKcal={dailySummary.remainingKcal}
          progressPercent={dailySummary.progressPercent}
          onPress={() => onNavigateTab && onNavigateTab('Diary')}
        />

        {/* Macro Breakdown Row */}
        <View style={homeStyles.gaugeCard}>
          <Text style={[homeStyles.sectionTitle, { alignSelf: 'flex-start' }]}>
            Chỉ Số Dinh Dưỡng Đa Lượng (Macros)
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

        {/* 3. Today's Meals Section Header */}
        <View style={homeStyles.sectionHeader}>
          <Text style={homeStyles.sectionTitle}>Bữa Ăn Hôm Nay</Text>
          <TouchableOpacity
            onPress={() => onNavigateTab && onNavigateTab('Diary')}
            activeOpacity={0.7}
          >
            <Text style={homeStyles.historyLinkText}>Xem Lịch Sử ➔</Text>
          </TouchableOpacity>
        </View>

        {/* 3 Quick Meal Cards */}
        <MealQuickCards
          breakfastKcal={dailySummary.breakfastKcal}
          lunchKcal={dailySummary.lunchKcal}
          dinnerKcal={dailySummary.dinnerKcal}
          onSelectMeal={handleSelectQuickMeal}
        />

        {/* 4. Daily Health Tip Card */}
        <View style={homeStyles.sectionHeader}>
          <Text style={homeStyles.sectionTitle}>Mẹo Dinh Dưỡng Hôm Nay</Text>
        </View>
        <DailyTipCard tip={currentTip} onShuffle={shuffleNextTip} />

        {/* 5. AI RAG Recommendation Card */}
        <View style={homeStyles.sectionHeader}>
          <Text style={homeStyles.sectionTitle}>Gợi Ý Bữa Ăn Tiếp Theo</Text>
        </View>
        <RecommendationCard
          recommendation={recommendation}
          onSelectDish={() => onNavigateTab && onNavigateTab('Diary')}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
