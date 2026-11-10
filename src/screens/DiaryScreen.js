import React, { useState } from 'react';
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
import { DateStrip } from '../components/diary/DateStrip';
import { MealFilterTabs } from '../components/diary/MealFilterTabs';
import { MealLogCard } from '../components/diary/MealLogCard';
import { FoodDetailModal } from '../components/diary/FoodDetailModal';
import { commonStyles } from '../styles/common.styles';
import { diaryStyles } from '../styles/diary.styles';

export function DiaryScreen({ onNavigateTab, onOpenScanner }) {
  const { isAuthenticated } = useAuth();
  const {
    selectedDate,
    setSelectedDate,
    selectedMealFilter,
    setSelectedMealFilter,
    mealLogs,
    removeMealLog,
    refreshMealLogs,
    isLoading,
  } = useNutrition();

  const [selectedFoodItem, setSelectedFoodItem] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const handleOpenDetail = (foodItem) => {
    setSelectedFoodItem(foodItem);
    setModalVisible(true);
  };

  const handleCloseDetail = () => {
    setModalVisible(false);
    setSelectedFoodItem(null);
  };

  return (
    <SafeAreaView style={commonStyles.safeArea}>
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
          <View style={diaryStyles.emptyCard}>
            <Text style={diaryStyles.emptyEmoji}>🔑</Text>
            <Text style={diaryStyles.emptyTitle}>Chưa Đăng Nhập Tài Khoản</Text>
            <Text style={diaryStyles.emptySubtitle}>
              Vui lòng đăng nhập hoặc đăng ký tài khoản để theo dõi nhật ký bữa ăn cá nhân theo ngày.
            </Text>
            <TouchableOpacity
              style={diaryStyles.emptyActionBtn}
              onPress={() => onNavigateTab && onNavigateTab('Profile')}
              activeOpacity={0.8}
            >
              <Text style={diaryStyles.emptyActionBtnText}>Đăng Nhập Ngay</Text>
            </TouchableOpacity>
          </View>
        ) : mealLogs.length > 0 ? (
          mealLogs.map((log) => (
            <MealLogCard
              key={log.id}
              log={log}
              onDelete={removeMealLog}
              onSelectFoodItem={handleOpenDetail}
            />
          ))
        ) : (
          <View style={diaryStyles.emptyCard}>
            <Text style={diaryStyles.emptyEmoji}>🍽️</Text>
            <Text style={diaryStyles.emptyTitle}>Chưa có bản ghi nào</Text>
            <Text style={diaryStyles.emptySubtitle}>
              Bạn chưa ghi nhận bữa ăn nào cho ngày này. Hãy hướng camera để quét đĩa thức ăn ngay!
            </Text>
            <TouchableOpacity
              style={diaryStyles.emptyActionBtn}
              onPress={onOpenScanner}
              activeOpacity={0.8}
            >
              <Text style={diaryStyles.emptyActionBtnText}>📸 Quét Món Ăn Ngay</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Food Detail Modal with Portion Slider */}
      <FoodDetailModal
        visible={modalVisible}
        foodItem={selectedFoodItem}
        onClose={handleCloseDetail}
      />
    </SafeAreaView>
  );
}
