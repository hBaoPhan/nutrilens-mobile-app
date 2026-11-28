export const DAY_GOAL_STATUS = {
  NONE: 'NONE',
  ACHIEVED: 'ACHIEVED',
  WARNING: 'WARNING',
};

export function formatIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDayGoalStatus(dayKcal = 0, dailyGoalKcal = 2000) {
  const kcal = parseFloat(dayKcal) || 0;
  const goal = Math.max(800, parseFloat(dailyGoalKcal) || 2000);
  if (kcal <= 0) return DAY_GOAL_STATUS.NONE;
  if (kcal <= goal * 1.1) return DAY_GOAL_STATUS.ACHIEVED;
  return DAY_GOAL_STATUS.WARNING;
}

export function formatMonthTitleVn(year, monthIndex) {
  return `Tháng ${monthIndex + 1}, ${year}`;
}

/**
 * Generates Monday-first calendar cells for a given year & 0-based monthIndex.
 */
export function buildCalendarMonthGrid(year, monthIndex) {
  const todayIso = formatIsoDate(new Date());
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  // Convert JS Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const cells = [];

  for (let i = 0; i < startOffset; i++) {
    cells.push({ key: `pad-start-${i}`, empty: true });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, monthIndex, day);
    const iso = formatIsoDate(d);
    cells.push({
      key: iso,
      empty: false,
      iso,
      dayNum: day,
      isToday: iso === todayIso,
    });
  }

  while (cells.length % 7 !== 0) {
    cells.push({ key: `pad-end-${cells.length}`, empty: true });
  }

  return cells;
}
