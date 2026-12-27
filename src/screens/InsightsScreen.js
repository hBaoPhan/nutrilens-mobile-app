import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Rect, Line, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useNutrition } from '../context/NutritionContext';
import {
  computeWeeklyInsights,
  getWeeklyAssessment,
  INSIGHT_DAY_STATUS,
} from '../utils/insightsCalculator';
import { commonStyles } from '../styles/common.styles';
import { insightsStyles } from '../styles/insights.styles';

export function InsightsScreen({ onNavigateTab }) {
  const { colors } = useTheme();
  const { user, isAuthenticated } = useAuth();
  const { allMealLogs, setSelectedDate, refreshMealLogs, isLoading } =
    useNutrition();

  const statusColors = useMemo(
    () => ({
      [INSIGHT_DAY_STATUS.ON_TARGET]: {
        bar: colors.success,
        bg: colors.successBg,
        text: colors.success,
        label: 'Đạt chuẩn',
      },
      [INSIGHT_DAY_STATUS.SURPLUS]: {
        bar: colors.primary,
        bg: colors.primarySoft,
        text: colors.primary,
        label: 'Vượt mức',
      },
      [INSIGHT_DAY_STATUS.DEFICIT]: {
        bar: colors.water,
        bg: colors.waterBg,
        text: colors.waterDark,
        label: 'Thiếu calo',
      },
      [INSIGHT_DAY_STATUS.NONE]: {
        bar: colors.goalNone,
        bg: colors.cardMuted,
        text: colors.textMuted,
        label: 'Chưa ghi',
      },
    }),
    [colors]
  );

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
    if (assessment.tone === 'surplus') return { backgroundColor: colors.primarySoft };
    if (assessment.tone === 'deficit') return { backgroundColor: colors.waterBg };
    if (assessment.tone === 'balanced') return { backgroundColor: colors.successBg };
    return { backgroundColor: colors.cardMuted };
  }, [assessment.tone, colors]);

  const assessmentToneTextStyle = useMemo(() => {
    if (assessment.tone === 'surplus') return { color: colors.primary };
    if (assessment.tone === 'deficit') return { color: colors.waterDark };
    if (assessment.tone === 'balanced') return { color: colors.success };
    return { color: colors.textSecondary };
  }, [assessment.tone, colors]);

  const handleSelectDay = (iso) => {
    setSelectedDate(iso);
    if (onNavigateTab) onNavigateTab('Diary');
  };

  // Chart geometry
  const chartW = 300;
  const chartH = 152;
  const topPad = 16;
  const bottomPad = 26;
  const plotH = chartH - topPad - bottomPad;
  const slotW = chartW / 7;
  const barW = 24;
  const goalY =
    weekly.dailyGoalKcal > 0
      ? topPad + plotH * (1 - Math.min(1, weekly.dailyGoalKcal / weekly.maxBarKcal))
      : topPad + plotH * 0.5;

  return (
    <SafeAreaView
      style={[commonStyles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={commonStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refreshMealLogs} />
        }
      >
        {/* Header */}
        <View style={insightsStyles.headerCard}>
          <View>
            <Text style={[insightsStyles.headerTitle, { color: colors.text }]}>
              Thống Kê Tuần
            </Text>
            <Text style={[insightsStyles.headerSub, { color: colors.textMuted }]}>
              7 ngày gần nhất ({weekly.rangeLabel})
            </Text>
          </View>
          {isAuthenticated ? (
            <View
              style={[
                insightsStyles.goalPill,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Ionicons name="flag-outline" size={14} color={colors.primary} />
              <Text style={[insightsStyles.goalPillText, { color: colors.text }]}>
                {weekly.dailyGoalKcal.toLocaleString()} kcal
              </Text>
            </View>
          ) : null}
        </View>

        {!isAuthenticated ? (
          <View
            testID="insights-guest-empty"
            style={[
              insightsStyles.emptyCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                insightsStyles.emptyIconBadge,
                { backgroundColor: colors.cardMuted },
              ]}
            >
              <Ionicons
                name="bar-chart-outline"
                size={28}
                color={colors.textSecondary}
              />
            </View>
            <Text style={[insightsStyles.emptyTitle, { color: colors.text }]}>
              Đăng Nhập Để Xem Báo Cáo Tuần
            </Text>
            <Text
              style={[insightsStyles.emptySubtitle, { color: colors.textMuted }]}
            >
              Theo dõi biểu đồ năng lượng 7 ngày, mức chênh lệch mục tiêu và chuỗi ngày đạt chuẩn của riêng bạn.
            </Text>
            <TouchableOpacity
              testID="insights-btn-login"
              style={[
                insightsStyles.emptyBtn,
                { backgroundColor: colors.surfaceInverse },
              ]}
              onPress={() => onNavigateTab && onNavigateTab('Profile')}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  insightsStyles.emptyBtnText,
                  { color: colors.textInverse },
                ]}
              >
                Đăng Nhập Ngay
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View testID="insights-authenticated-view">
            {/* KPI Summary Row */}
            <View style={insightsStyles.kpiRow}>
              <View
                style={[
                  insightsStyles.kpiCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[insightsStyles.kpiLabel, { color: colors.textMuted }]}>
                  Trung Bình Ngày
                </Text>
                <Text
                  testID="insights-avg-kcal"
                  style={[insightsStyles.kpiValue, { color: colors.text }]}
                >
                  {weekly.weeklyAverageKcal.toLocaleString()}
                </Text>
                <Text style={[insightsStyles.kpiUnit, { color: colors.textMuted }]}>
                  kcal/ngày
                </Text>
              </View>
              <View
                style={[
                  insightsStyles.kpiCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[insightsStyles.kpiLabel, { color: colors.textMuted }]}>
                  Tổng 7 Ngày
                </Text>
                <Text
                  testID="insights-total-kcal"
                  style={[insightsStyles.kpiValue, { color: colors.text }]}
                >
                  {weekly.weeklyTotalKcal.toLocaleString()}
                </Text>
                <Text style={[insightsStyles.kpiUnit, { color: colors.textMuted }]}>
                  kcal
                </Text>
              </View>
              <View
                style={[
                  insightsStyles.kpiCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[insightsStyles.kpiLabel, { color: colors.textMuted }]}>
                  Đạt Mục Tiêu
                </Text>
                <Text
                  testID="insights-days-on-target"
                  style={[insightsStyles.kpiValue, { color: colors.success }]}
                >
                  {weekly.daysOnTarget}/7
                </Text>
                <Text style={[insightsStyles.kpiUnit, { color: colors.textMuted }]}>
                  ngày
                </Text>
              </View>
            </View>

            {/* 7-Day Calibrated SVG Bar Chart */}
            <View
              style={[
                insightsStyles.chartCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
              testID="insights-bar-chart"
            >
              <Text style={[insightsStyles.chartTitle, { color: colors.text }]}>
                Biểu Đồ Calo 7 Ngày So Với Mục Tiêu
              </Text>
              <View style={insightsStyles.chartWrapper}>
                <Svg
                  width="100%"
                  height={chartH}
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  preserveAspectRatio="xMidYMid meet"
                >
                  <Line
                    x1={10}
                    y1={goalY}
                    x2={chartW - 10}
                    y2={goalY}
                    stroke={colors.textMuted}
                    strokeWidth={1.3}
                    strokeDasharray="4,4"
                  />

                  {weekly.days.map((day, idx) => {
                    const ratio =
                      weekly.maxBarKcal > 0
                        ? Math.min(1, day.totalKcal / weekly.maxBarKcal)
                        : 0;
                    const barHeight = Math.max(
                      day.totalKcal > 0 ? 6 : 3,
                      plotH * ratio
                    );
                    const x = idx * slotW + (slotW - barW) / 2;
                    const y = topPad + plotH - barHeight;
                    const palette =
                      statusColors[day.status] || statusColors.NONE;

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
                          fontWeight={day.isToday ? '800' : '600'}
                          fill={day.isToday ? colors.text : colors.textMuted}
                          textAnchor="middle"
                        >
                          {day.dayNameVn}
                        </SvgText>
                      </React.Fragment>
                    );
                  })}
                </Svg>
              </View>

              <View
                style={[
                  insightsStyles.legendRow,
                  { borderTopColor: colors.borderLight },
                ]}
              >
                {[
                  { color: colors.success, text: 'Đạt mục tiêu' },
                  { color: colors.primary, text: 'Vượt mức' },
                  { color: colors.water, text: 'Thiếu calo' },
                ].map((item) => (
                  <View key={item.text} style={insightsStyles.legendItem}>
                    <View
                      style={[
                        insightsStyles.legendDot,
                        { backgroundColor: item.color },
                      ]}
                    />
                    <Text
                      style={[
                        insightsStyles.legendText,
                        { color: colors.textMuted },
                      ]}
                    >
                      {item.text}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Weekly Trend Assessment Card */}
            <View
              testID="insights-assessment-card"
              style={[
                insightsStyles.assessmentCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text
                style={[insightsStyles.assessmentHeading, { color: colors.text }]}
              >
                💡 Nhận Xét & Xu Hướng Dinh Dưỡng
              </Text>
              <View style={[insightsStyles.assessmentBadge, assessmentToneStyle]}>
                <Text
                  style={[
                    insightsStyles.assessmentBadgeText,
                    assessmentToneTextStyle,
                  ]}
                >
                  {assessment.title}
                </Text>
              </View>
              <Text
                testID="insights-assessment-stats"
                style={[
                  insightsStyles.assessmentStats,
                  { color: colors.textSecondary },
                ]}
              >
                {assessment.statsLine}
              </Text>
              <Text
                testID="insights-assessment-advice"
                style={[
                  insightsStyles.assessmentAdvice,
                  { color: colors.textMuted },
                ]}
              >
                {assessment.advice}
              </Text>
              <TouchableOpacity
                testID="insights-btn-jump-diary"
                style={[
                  insightsStyles.assessmentCtaBtn,
                  { backgroundColor: colors.surfaceInverse },
                ]}
                onPress={() => onNavigateTab && onNavigateTab('Diary')}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    insightsStyles.assessmentCtaText,
                    { color: colors.textInverse },
                  ]}
                >
                  Xem Nhật Ký Bữa Ăn →
                </Text>
              </TouchableOpacity>
            </View>

            {/* Daily Breakdown Cards */}
            <Text style={[insightsStyles.sectionTitle, { color: colors.text }]}>
              Chi Tiết Từng Ngày
            </Text>
            {[...weekly.days].reverse().map((day) => {
              const palette = statusColors[day.status] || statusColors.NONE;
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
                    { backgroundColor: colors.card, borderColor: colors.border },
                    day.isToday && {
                      borderWidth: 1.5,
                      borderColor: colors.primary,
                    },
                  ]}
                  onPress={() => handleSelectDay(day.iso)}
                  activeOpacity={0.75}
                >
                  <View style={insightsStyles.dayRowLeft}>
                    <View
                      style={[
                        insightsStyles.dayBadge,
                        { backgroundColor: colors.cardMuted },
                        day.isToday && {
                          backgroundColor: colors.surfaceInverse,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          insightsStyles.dayBadgeName,
                          {
                            color: day.isToday
                              ? colors.textInverse
                              : colors.text,
                          },
                        ]}
                      >
                        {day.dayNameVn}
                      </Text>
                      <Text
                        style={[
                          insightsStyles.dayBadgeDate,
                          {
                            color: day.isToday
                              ? colors.textInverseMuted
                              : colors.textMuted,
                          },
                        ]}
                      >
                        {day.dateDisplay}
                      </Text>
                    </View>
                    <View>
                      <Text
                        style={[
                          insightsStyles.dayKcalText,
                          { color: colors.text },
                        ]}
                      >
                        {day.totalKcal.toLocaleString()} kcal
                      </Text>
                      <Text
                        style={[
                          insightsStyles.dayMealCount,
                          { color: colors.textMuted },
                        ]}
                      >
                        {day.mealCount > 0
                          ? `${day.mealCount} bữa ăn`
                          : 'Chưa có bữa ăn'}
                        {day.isToday ? ' • Hôm nay' : ''}
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      insightsStyles.deltaBadge,
                      { backgroundColor: palette.bg },
                    ]}
                  >
                    <Text
                      style={[
                        insightsStyles.deltaText,
                        { color: palette.text },
                      ]}
                    >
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
