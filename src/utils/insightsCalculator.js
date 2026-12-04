import { formatIsoDate } from './calendarUtils';

const VN_WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export const INSIGHT_DAY_STATUS = {
  NONE: 'NONE',
  ON_TARGET: 'ON_TARGET',
  SURPLUS: 'SURPLUS',
  DEFICIT: 'DEFICIT',
};

export function classifyDayInsight(totalKcal, dailyGoalKcal) {
  const kcal = parseFloat(totalKcal) || 0;
  const goal = parseFloat(dailyGoalKcal) || 0;
  if (kcal <= 0 || goal <= 0) return INSIGHT_DAY_STATUS.NONE;

  const delta = kcal - goal;
  const tolerance = goal * 0.1;
  if (Math.abs(delta) <= tolerance) return INSIGHT_DAY_STATUS.ON_TARGET;
  if (delta > tolerance) return INSIGHT_DAY_STATUS.SURPLUS;
  return INSIGHT_DAY_STATUS.DEFICIT;
}

/**
 * Computes 7-day rolling statistics ending on referenceDate (mirrors ARNutriLensSceneManager.Insights.cs).
 */
export function computeWeeklyInsights(
  allMealLogs = [],
  dailyGoalKcal = 0,
  referenceDate = new Date()
) {
  const safeGoal = Math.max(0, Math.round(parseFloat(dailyGoalKcal) || 0));
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  // Index logs by YYYY-MM-DD
  const byDate = {};
  (Array.isArray(allMealLogs) ? allMealLogs : []).forEach((log) => {
    if (!log || !log.loggedAt) return;
    const key = String(log.loggedAt).slice(0, 10);
    if (!byDate[key]) byDate[key] = { kcal: 0, count: 0 };
    byDate[key].kcal += parseFloat(log.totalKcal) || 0;
    byDate[key].count += 1;
  });

  const days = [];
  let weeklyTotalKcal = 0;
  let daysLogged = 0;
  let daysOnTarget = 0;
  let maxBarKcal = Math.max(safeGoal, 1000);

  for (let offset = -6; offset <= 0; offset += 1) {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    const iso = formatIsoDate(d);
    const entry = byDate[iso] || { kcal: 0, count: 0 };
    const totalKcal = Math.round(entry.kcal);
    const delta = safeGoal > 0 ? totalKcal - safeGoal : 0;
    const status = classifyDayInsight(totalKcal, safeGoal);

    weeklyTotalKcal += totalKcal;
    if (totalKcal > 0) daysLogged += 1;
    if (status === INSIGHT_DAY_STATUS.ON_TARGET) daysOnTarget += 1;
    if (totalKcal > maxBarKcal) maxBarKcal = totalKcal;

    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');

    days.push({
      iso,
      dayNameVn: VN_WEEKDAYS[d.getDay()],
      dateDisplay: `${dd}/${mm}`,
      totalKcal,
      mealCount: entry.count,
      delta,
      status,
      isToday: offset === 0,
    });
  }

  const weeklyAverageKcal = daysLogged > 0 ? Math.round(weeklyTotalKcal / daysLogged) : 0;
  const rangeLabel = `${days[0].dateDisplay} – ${days[days.length - 1].dateDisplay}`;

  return {
    days,
    dailyGoalKcal: safeGoal,
    weeklyTotalKcal,
    weeklyAverageKcal,
    daysLogged,
    daysOnTarget,
    maxBarKcal: Math.round(maxBarKcal * 1.1),
    rangeLabel,
  };
}
