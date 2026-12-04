import { formatIsoDate } from './calendarUtils';

/**
 * Computes consecutive daily activity streak from meal logs.
 * Mirrors Unity Activity Streak calculation on Home & Profile.
 */
export function computeActivityStreak(allMealLogs = [], referenceDate = new Date()) {
  const loggedDates = new Set();
  (Array.isArray(allMealLogs) ? allMealLogs : []).forEach((log) => {
    if (!log || !log.loggedAt) return;
    const iso = String(log.loggedAt).slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
      loggedDates.add(iso);
    }
  });

  if (loggedDates.size === 0) {
    return { streakDays: 0, isActiveToday: false, totalLoggedDays: 0 };
  }

  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const todayIso = formatIsoDate(today);
  const isActiveToday = loggedDates.has(todayIso);

  const cursor = new Date(today);
  if (!isActiveToday) {
    cursor.setDate(cursor.getDate() - 1);
    if (!loggedDates.has(formatIsoDate(cursor))) {
      return { streakDays: 0, isActiveToday: false, totalLoggedDays: loggedDates.size };
    }
  }

  let streakDays = 0;
  while (loggedDates.has(formatIsoDate(cursor))) {
    streakDays += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return {
    streakDays,
    isActiveToday,
    totalLoggedDays: loggedDates.size,
  };
}
