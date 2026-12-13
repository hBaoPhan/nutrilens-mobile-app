import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Rect, Line, Text as SvgText } from 'react-native-svg';
import { useAuth } from '../context/AuthContext';
import { useNutrition } from '../context/NutritionContext';
import {
  computeWeeklyInsights,
  getWeeklyAssessment,
  INSIGHT_DAY_STATUS,
} from '../utils/insightsCalculator';
import { commonStyles } from '../styles/common.styles';
import { insightsStyles } from '../styles/insights.styles';
import { COLORS } from '../styles/theme';

const STATUS_COLORS = {
  [INSIGHT_DAY_STATUS.ON_TARGET]: {
    bar: '#10B981',
    bg: '#D1FAE5',
    text: '#065F46',
    label: 'Đạt chuẩn',
  },
  [INSIGHT_DAY_STATUS.SURPLUS]: {
    bar: '#F97316',
    bg: '#FFEDD5',
    text: '#9A3412',
    label: 'Vượt mức',
  },
  [INSIGHT_DAY_STATUS.DEFICIT]: {
    bar: '#38BDF8',
    bg: '#E0F2FE',
    text: '#0369A1',
    label: 'Thiếu calo',
  },
  [INSIGHT_DAY_STATUS.NONE]: {
    bar: '#CBD5E1',
    bg: '#F1F5F9',
    text: '#64748B',
    label: 'Chưa ghi',
  },
};

export function InsightsScreen({ onNavigateTab }) {
  const { user, isAuthenticated } = useAuth();
  const { allMealLogs, setSelectedDate, refreshMealLogs, isLoading } = useNutrition();

  const weekly = useMemo(
    () =>
      computeWeeklyInsights(
        isAuthenticated ? allMealLogs : [],
        isAuthenticated ? user.dailyCalorieGoal || 2000 : 0
      ),
    [allMealLogs, isAuthenticated, user.dailyCalorieGoal]
  );

  const assessment = useMemo(() => getWeeklyAssessment(weekly), [weekly]);

  const assessmentToneStyle = useMemo(() => {
    if (assessment.tone === 'surplus') return insightsStyles.assessmentBadgeSurplus;
    if (assessment.tone === 'deficit') return insightsStyles.assessmentBadgeDeficit;
    if (assessment.tone === 'balanced') return insightsStyles.assessmentBadgeBalanced;
    return insightsStyles.assessmentBadgeNeutral;
  }, [assessment.tone]);

  const assessmentToneTextStyle = useMemo(() => {
    if (assessment.tone === 'surplus') return insightsStyles.assessmentBadgeTextSurplus;
    if (assessment.tone === 'deficit') return insightsStyles.assessmentBadgeTextDeficit;
    if (assessment.tone === 'balanced') return insightsStyles.assessmentBadgeTextBalanced;
    return insightsStyles.assessmentBadgeTextNeutral;
  }, [assessment.tone]);

  const handleSelectDay = (iso) => {
    setSelectedDate(iso);
    if (onNavigateTab) onNavigateTab('Diary');
  };

  // Chart geometry
  const chartW = 300;
  const chartH = 150;
  const topPad = 14;
  const bottomPad = 26;
  const plotH = chartH - topPad - bottomPad;
  const slotW = chartW / 7;
  const barW = 24;
  const goalY =
    weekly.dailyGoalKcal > 0
      ? topPad + plotH * (1 - Math.min(1, weekly.dailyGoalKcal / weekly.maxBarKcal))
      : topPad + plotH * 0.5;

  return (
    <SafeAreaView style={commonStyles.safeArea}>
      <ScrollView
        contentContainerStyle={commonStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refreshMealLogs} />
        }
      >
        {/* Header Card */}
        <View style={insightsStyles.headerCard}>
          <View>
            <Text style={insightsStyles.headerTitle}>Thống Kê Tuần</Text>
            <Text style={insightsStyles.headerSub}>7 ngày gần nhất ({weekly.rangeLabel})</Text>
          </View>
          {isAuthenticated ? (
            <View style={insightsStyles.goalPill}>
              <Text style={insightsStyles.goalPillText}>
                🎯 {weekly.dailyGoalKcal.toLocaleString()} kcal
              </Text>
            </View>
          ) : null}
        </View>

        {!isAuthenticated ? (
          <View testID="insights-guest-empty" style={insightsStyles.emptyCard}>
            <Text style={insightsStyles.emptyEmoji}>📊</Text>
            <Text style={insightsStyles.emptyTitle}>Đăng Nhập Để Xem Báo Cáo Tuần</Text>
            <Text style={insightsStyles.emptySubtitle}>
              Theo dõi biểu đồ năng lượng 7 ngày, mức chênh lệch mục tiêu và chuỗi ngày đạt chuẩn của riêng bạn.
            </Text>
            <TouchableOpacity
              testID="insights-btn-login"
              style={insightsStyles.emptyBtn}
              onPress={() => onNavigateTab && onNavigateTab('Profile')}
              activeOpacity={0.8}
            >
              <Text style={insightsStyles.emptyBtnText}>Đăng Nhập Ngay</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View testID="insights-authenticated-view">
            {/* KPI Summary Row */}
            <View style={insightsStyles.kpiRow}>
              <View style={insightsStyles.kpiCard}>
                <Text style={insightsStyles.kpiLabel}>Trung Bình Ngày</Text>
                <Text testID="insights-avg-kcal" style={insightsStyles.kpiValue}>
                  {weekly.weeklyAverageKcal.toLocaleString()}
                </Text>
                <Text style={insightsStyles.kpiUnit}>kcal/ngày</Text>
              </View>
              <View style={insightsStyles.kpiCard}>
                <Text style={insightsStyles.kpiLabel}>Tổng 7 Ngày</Text>
                <Text testID="insights-total-kcal" style={insightsStyles.kpiValue}>
                  {weekly.weeklyTotalKcal.toLocaleString()}
                </Text>
                <Text style={insightsStyles.kpiUnit}>kcal</Text>
              </View>
              <View style={insightsStyles.kpiCard}>
                <Text style={insightsStyles.kpiLabel}>Đạt Mục Tiêu</Text>
                <Text
                  testID="insights-days-on-target"
                  style={[insightsStyles.kpiValue, { color: COLORS.success }]}
                >
                  {weekly.daysOnTarget}/7
                </Text>
                <Text style={insightsStyles.kpiUnit}>ngày</Text>
              </View>
            </View>

            {/* 7-Day SVG Bar Chart */}
            <View style={insightsStyles.chartCard} testID="insights-bar-chart">
              <Text style={insightsStyles.chartTitle}>Biểu Đồ Calo 7 Ngày So Với Mục Tiêu</Text>
              <View style={insightsStyles.chartWrapper}>
                <Svg width={chartW} height={chartH} viewBox={`0 0 ${chartW} ${chartH}`}>
                  {/* Dashed Daily Goal Reference Line */}
                  <Line
                    x1={4}
                    y1={goalY}
                    x2={chartW - 4}
                    y2={goalY}
                    stroke={COLORS.primary}
                    strokeWidth={1.5}
                    strokeDasharray="4,4"
                  />

                  {weekly.days.map((day, idx) => {
                    const ratio =
                      weekly.maxBarKcal > 0
                        ? Math.min(1, day.totalKcal / weekly.maxBarKcal)
                        : 0;
                    const barHeight = Math.max(day.totalKcal > 0 ? 6 : 3, plotH * ratio);
                    const x = idx * slotW + (slotW - barW) / 2;
                    const y = topPad + plotH - barHeight;
                    const palette = STATUS_COLORS[day.status] || STATUS_COLORS.NONE;

                    return (
                      <React.Fragment key={day.iso}>
                        <Rect
                          x={x}
                          y={y}
                          width={barW}
                          height={barHeight}
                          rx={6}
                          fill={palette.bar}
                        />
                        <SvgText
                          x={x + barW / 2}
                          y={chartH - 6}
                          fontSize="11"
                          fontWeight={day.isToday ? '700' : '500'}
                          fill={day.isToday ? COLORS.primaryDark : COLORS.textMuted}
                          textAnchor="middle"
                        >
                          {day.dayNameVn}
                        </SvgText>
                      </React.Fragment>
                    );
                  })}
                </Svg>
              </View>

              <View style={insightsStyles.legendRow}>
                {[
                  { color: '#10B981', text: 'Đạt mục tiêu' },
                  { color: '#F97316', text: 'Vượt mức' },
                  { color: '#38BDF8', text: 'Thiếu calo' },
                ].map((item) => (
                  <View key={item.text} style={insightsStyles.legendItem}>
                    <View style={[insightsStyles.legendDot, { backgroundColor: item.color }]} />
                    <Text style={insightsStyles.legendText}>{item.text}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Weekly Nutritional Trend & Advice Card (Unity 6ebfc83 / Insights.cs:338-358) */}
            <View testID="insights-assessment-card" style={insightsStyles.assessmentCard}>
              <Text style={insightsStyles.assessmentHeading}>
                💡 Nhận Xét & Xu Hướng Dinh Dưỡng
              </Text>
              <View style={[insightsStyles.assessmentBadge, assessmentToneStyle]}>
                <Text style={[insightsStyles.assessmentBadgeText, assessmentToneTextStyle]}>
                  {assessment.title}
                </Text>
              </View>
              <Text testID="insights-assessment-stats" style={insightsStyles.assessmentStats}>
                {assessment.statsLine}
              </Text>
              <Text testID="insights-assessment-advice" style={insightsStyles.assessmentAdvice}>
                {assessment.advice}
              </Text>
              <TouchableOpacity
                testID="insights-btn-jump-diary"
                style={insightsStyles.assessmentCtaBtn}
                onPress={() => onNavigateTab && onNavigateTab('Diary')}
                activeOpacity={0.8}
              >
                <Text style={insightsStyles.assessmentCtaText}>Xem Nhật Ký Bữa Ăn ➔</Text>
              </TouchableOpacity>
            </View>

            {/* Daily Breakdown Cards (Newest First) */}
            <Text style={insightsStyles.sectionTitle}>Chi Tiết Từng Ngày</Text>
            {[...weekly.days].reverse().map((day) => {
              const palette = STATUS_COLORS[day.status] || STATUS_COLORS.NONE;
              const deltaText =
                day.totalKcal <= 0
                  ? palette.label
                  : `${day.delta >= 0 ? '+' : ''}${day.delta} kcal`;

              return (
                <TouchableOpacity
                  key={day.iso}
                  testID={`insights-day-${day.iso}`}
                  style={[
                    insightsStyles.dayRowCard,
                    day.isToday && insightsStyles.dayRowToday,
                  ]}
                  onPress={() => handleSelectDay(day.iso)}
                  activeOpacity={0.75}
                >
                  <View style={insightsStyles.dayRowLeft}>
                    <View
                      style={[
                        insightsStyles.dayBadge,
                        day.isToday && insightsStyles.dayBadgeToday,
                      ]}
                    >
                      <Text
                        style={[
                          insightsStyles.dayBadgeName,
                          day.isToday && insightsStyles.dayBadgeNameToday,
                        ]}
                      >
                        {day.dayNameVn}
                      </Text>
                      <Text
                        style={[
                          insightsStyles.dayBadgeDate,
                          day.isToday && insightsStyles.dayBadgeDateToday,
                        ]}
                      >
                        {day.dateDisplay}
                      </Text>
                    </View>
                    <View>
                      <Text style={insightsStyles.dayKcalText}>
                        {day.totalKcal.toLocaleString()} kcal
                      </Text>
                      <Text style={insightsStyles.dayMealCount}>
                        {day.mealCount > 0 ? `${day.mealCount} bữa ăn` : 'Chưa có bữa ăn'}
                        {day.isToday ? ' • Hôm nay' : ''}
                      </Text>
                    </View>
                  </View>

                  <View style={[insightsStyles.deltaBadge, { backgroundColor: palette.bg }]}>
                    <Text style={[insightsStyles.deltaText, { color: palette.text }]}>
                      {deltaText}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
