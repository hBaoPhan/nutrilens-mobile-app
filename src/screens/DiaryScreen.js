import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useNutrition } from '../context/NutritionContext';
import { DateStrip } from '../components/diary/DateStrip';
import { CalendarDatePickerModal } from '../components/diary/CalendarDatePickerModal';
import { MealFilterTabs } from '../components/diary/MealFilterTabs';
import { MealLogCard } from '../components/diary/MealLogCard';
import { MealLogEditModal } from '../components/diary/MealLogEditModal';
import { FoodDetailModal } from '../components/diary/FoodDetailModal';
import { commonStyles } from '../styles/common.styles';
import { diaryStyles } from '../styles/diary.styles';

export function DiaryScreen({ onNavigateTab, onOpenScanner }) {
  const { colors } = useTheme();
  const { isAuthenticated } = useAuth();
  const {
    selectedDate,
    setSelectedDate,
    selectedMealFilter,
    setSelectedMealFilter,
    mealLogs,
    dailyKcalMap,
    dailySummary,
    editMealLog,
    removeMealLog,
    refreshMealLogs,
    isLoading,
  } = useNutrition();

  const [selectedFoodItem, setSelectedFoodItem] = useState(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [editingLog, setEditingLog] = useState(null);

  const handleOpenDetail = (foodItem) => {
    setSelectedFoodItem(foodItem);
    setDetailVisible(true);
  };

  const handleCloseDetail = () => {
    setDetailVisible(false);
    setSelectedFoodItem(null);
  };

  return (
    <SafeAreaView
      style={[commonStyles.safeArea, { backgroundColor: colors.background }]}
    >
      {/* Top Bar with Calendar Date Picker Trigger */}
      <View style={diaryStyles.diaryTopBar}>
        <Text style={[diaryStyles.diaryTopTitle, { color: colors.text }]}>
          Nhật Ký Dinh Dưỡng
        </Text>
        <TouchableOpacity
          testID="btn-open-calendar"
          style={[
            diaryStyles.calendarTriggerBtn,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          onPress={() => setCalendarVisible(true)}
          activeOpacity={0.75}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <Ionicons name="calendar-outline" size={15} color={colors.primary} />
          <Text style={[diaryStyles.calendarTriggerText, { color: colors.text }]}>
            {selectedDate}
          </Text>
        </TouchableOpacity>
      </View>

      {/* 1. Date Strip Carousel */}
      <DateStrip
        selectedDate={selectedDate}
        onSelectDate={(date) => setSelectedDate(date)}
      />

      {/* 2. Meal Filter Tabs */}
      <MealFilterTabs
        activeFilter={selectedMealFilter}
        onSelectFilter={(f) => setSelectedMealFilter(f)}
      />

      {/* 3. Meal Logs List */}
      <ScrollView
        contentContainerStyle={[commonStyles.scrollContent, { paddingTop: 0 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refreshMealLogs} />
        }
      >
        {!isAuthenticated ? (
          <View
            testID="diary-guest-empty"
            style={[
              diaryStyles.emptyCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                diaryStyles.emptyIconBadge,
                { backgroundColor: colors.cardMuted },
              ]}
            >
              <Ionicons
                name="lock-closed-outline"
                size={26}
                color={colors.textSecondary}
              />
            </View>
            <Text style={[diaryStyles.emptyTitle, { color: colors.text }]}>
              Chưa Đăng Nhập Tài Khoản
            </Text>
            <Text style={[diaryStyles.emptySubtitle, { color: colors.textMuted }]}>
              Vui lòng đăng nhập hoặc đăng ký tài khoản để theo dõi nhật ký bữa ăn cá nhân theo ngày.
            </Text>
            <TouchableOpacity
              style={[
                diaryStyles.emptyActionBtn,
                { backgroundColor: colors.surfaceInverse },
              ]}
              onPress={() => onNavigateTab && onNavigateTab('Profile')}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  diaryStyles.emptyActionBtnText,
                  { color: colors.textInverse },
                ]}
              >
                Đăng Nhập Ngay
              </Text>
            </TouchableOpacity>
          </View>
        ) : mealLogs.length > 0 ? (
          mealLogs.map((log) => (
            <MealLogCard
              key={log.id}
              log={log}
              onEdit={(targetLog) => setEditingLog(targetLog)}
              onDelete={removeMealLog}
              onSelectFoodItem={handleOpenDetail}
            />
          ))
        ) : (
          <View
            testID="diary-no-meals"
            style={[
              diaryStyles.emptyCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                diaryStyles.emptyIconBadge,
                { backgroundColor: colors.primarySoft },
              ]}
            >
              <Ionicons
                name="restaurant-outline"
                size={26}
                color={colors.primary}
              />
            </View>
            <Text style={[diaryStyles.emptyTitle, { color: colors.text }]}>
              Chưa có bản ghi nào
            </Text>
            <Text style={[diaryStyles.emptySubtitle, { color: colors.textMuted }]}>
              Bạn chưa ghi nhận bữa ăn nào cho ngày này. Hãy hướng camera để quét đĩa thức ăn ngay!
            </Text>
            <TouchableOpacity
              style={[
                diaryStyles.emptyActionBtn,
                { backgroundColor: colors.primary },
              ]}
              onPress={onOpenScanner}
              activeOpacity={0.8}
            >
              <Ionicons name="scan" size={18} color={colors.textWhite} />
              <Text style={diaryStyles.emptyActionBtnText}>Quét Món Ăn Ngay</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Full-Month Calendar Picker Modal */}
      <CalendarDatePickerModal
        visible={calendarVisible}
        selectedDate={selectedDate}
        dailyKcalMap={dailyKcalMap}
        dailyGoal={dailySummary.dailyGoal}
        onSelectDate={(iso) => setSelectedDate(iso)}
        onClose={() => setCalendarVisible(false)}
      />

      {/* Meal Log Edit & Delete Modal */}
      <MealLogEditModal
        visible={!!editingLog}
        mealLog={editingLog}
        onSave={editMealLog}
        onDelete={removeMealLog}
        onClose={() => setEditingLog(null)}
      />

      {/* Food Detail Modal with Portion Slider */}
      <FoodDetailModal
        visible={detailVisible}
        foodItem={selectedFoodItem}
        onClose={handleCloseDetail}
      />
    </SafeAreaView>
  );
}
